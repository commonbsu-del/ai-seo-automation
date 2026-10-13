import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ClientDataSource, ConnectionState, IntegrationProvider } from "@/data/mock-integrations";
import { formatDisplayDate } from "./shared";
import { createAgentJob, getActiveJob } from "./jobs";
import { revokeShopifyCredentials, storeShopifyCredentials } from "@/lib/shopify/token-manager";
import { normalizeShopifyDomain } from "@/lib/shopify/validation";

interface IntegrationConfig {
  property?: string;
  property_id?: string;
  property_name?: string;
  property_type?: string;
  store_domain?: string;
  products_count?: number;
  account_email?: string;
}

const CANONICAL_PROVIDERS: IntegrationProvider[] = ["gsc", "ga4", "shopify"];

const PROVIDER_METADATA: Record<IntegrationProvider, { name: string; subtitle: string }> = {
  gsc: {
    name: "Google Search Console",
    subtitle: "Organic search performance, impressions, queries, and indexation status",
  },
  ga4: {
    name: "Google Analytics 4",
    subtitle: "Organic sessions, landing pages, engagement rate, and conversions",
  },
  shopify: {
    name: "Shopify Storefront",
    subtitle: "Product catalog sync, collection URLs, handle mapping, and metadata",
  },
};

/**
 * Maps a database client_integrations row to a sanitized ClientDataSource.
 * Guaranteed: NO access tokens, refresh tokens, client secrets, or sensitive credentials.
 */
function mapRowToSource(row: {
  id: string;
  client_id: string;
  provider: string;
  status: string;
  external_account_id: string | null;
  config_json: unknown;
  last_sync_at: string | null;
  last_sync_status: string | null;
  last_error: string | null;
  created_at: string;
}): ClientDataSource {
  const provider = (row.provider?.toLowerCase() || "gsc") as IntegrationProvider;
  const meta = PROVIDER_METADATA[provider] || {
    name: row.provider,
    subtitle: "External data source connection",
  };

  const config = (row.config_json as unknown as IntegrationConfig) || {};

  let state: ConnectionState = "Disconnected";
  const statusLower = (row.status || "").toLowerCase();
  if (statusLower === "connected") {
    state = "Connected";
  } else if (statusLower === "syncing") {
    state = "Syncing";
  } else if (statusLower === "error" || row.last_sync_status === "failed") {
    state = "Error";
  } else if (statusLower === "action_required" || statusLower === "needs_reconnect") {
    state = "Action Required";
  }

  // Authoritative extraction of property / store identifiers
  let property: string | undefined;
  let propertyType: string | undefined;
  let propertyId: string | undefined;
  let storeDomain: string | undefined;

  if (provider === "gsc") {
    property = config.property || row.external_account_id || undefined;
    propertyType = config.property_type || (property?.startsWith("sc-domain:") ? "domain" : property ? "url_prefix" : undefined);
  } else if (provider === "ga4") {
    property = config.property_name || config.property || (row.external_account_id ? `GA4 Property (${row.external_account_id})` : undefined);
    propertyId = config.property_id || row.external_account_id || undefined;
  } else if (provider === "shopify") {
    storeDomain = config.store_domain || row.external_account_id || undefined;
  }

  return {
    id: row.id,
    clientId: row.client_id,
    provider,
    name: meta.name,
    subtitle: meta.subtitle,
    status: state,
    statusMessage: row.last_error || undefined,
    account: config.account_email || (provider === "ga4" && propertyId ? `Google Analytics (${propertyId})` : undefined),
    property,
    propertyType,
    propertyId,
    storeDomain,
    productsCount: config.products_count,
    lastSync: row.last_sync_at ? formatDisplayDate(row.last_sync_at) : "Never synced",
    lastSuccessfulSync: row.last_sync_at ? formatDisplayDate(row.last_sync_at) : undefined,
    connectedAt: formatDisplayDate(row.created_at),
  };
}

/**
 * Creates a default disconnected placeholder for a provider when no DB row exists yet.
 */
function createDefaultSource(clientId: string, provider: IntegrationProvider): ClientDataSource {
  const meta = PROVIDER_METADATA[provider];
  return {
    id: `placeholder-${clientId}-${provider}`,
    clientId,
    provider,
    name: meta.name,
    subtitle: meta.subtitle,
    status: "Disconnected",
    lastSync: "Never synced",
  };
}

/**
 * Fetches sanitized, client-scoped integration connections from public.client_integrations.
 * Strictly excludes credential_reference and secret tokens from returning to frontend.
 * Always ensures the 3 canonical client providers (gsc, ga4, shopify) are represented.
 */
export async function getClientIntegrations(clientId: string): Promise<ClientDataSource[]> {
  const supabase = await createClient();

  // Explicitly select only non-sensitive metadata columns
  const { data, error } = await supabase
    .from("client_integrations")
    .select("id, client_id, provider, status, external_account_id, config_json, last_sync_at, last_sync_status, last_error, created_at")
    .eq("client_id", clientId)
    .in("provider", CANONICAL_PROVIDERS)
    .order("provider", { ascending: true });

  if (error || !data) {
    return CANONICAL_PROVIDERS.map((p) => createDefaultSource(clientId, p));
  }

  // Transient sync progress comes strictly from Phase 14 agent_jobs
  const { data: activeJobs } = await supabase
    .from("agent_jobs")
    .select("job_type, status")
    .eq("client_id", clientId)
    .eq("agent_type", "integration_sync")
    .in("status", ["queued", "running"]);

  const activeSyncProviders = new Set<string>();
  if (activeJobs) {
    for (const job of activeJobs) {
      if (typeof job.job_type === "string" && job.job_type.endsWith("_sync")) {
        activeSyncProviders.add(job.job_type.replace(/_sync$/, ""));
      }
    }
  }

  const existingMap = new Map<IntegrationProvider, ClientDataSource>();
  for (const row of data) {
    const provider = row.provider?.toLowerCase() as IntegrationProvider;
    if (CANONICAL_PROVIDERS.includes(provider)) {
      const source = mapRowToSource(row);
      if (activeSyncProviders.has(provider)) {
        source.status = "Syncing";
      }
      existingMap.set(provider, source);
    }
  }

  // Guarantee all 3 canonical providers are returned in consistent order
  return CANONICAL_PROVIDERS.map((provider) => {
    return existingMap.get(provider) || createDefaultSource(clientId, provider);
  });
}

/**
 * Disconnects an integration for a specific client and provider.
 * Uses service role to mutate public.client_integrations after server authorization.
 * Strictly client-scoped: does NOT affect any other client or provider.
 */
export async function disconnectClientIntegration(
  clientId: string,
  provider: IntegrationProvider
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = createAdminClient();

    if (provider === "shopify") {
      await revokeShopifyCredentials(clientId);
    }

    const { error } = await admin
      .from("client_integrations")
      .update({
        status: "disconnected",
        external_account_id: null,
        credential_reference: null,
        config_json: {},
        last_error: null,
        updated_at: new Date().toISOString(),
      })
      .eq("client_id", clientId)
      .eq("provider", provider);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to disconnect integration";
    return { success: false, error: msg };
  }
}

/**
 * Configures or re-connects an integration for a specific client and provider with safe metadata.
 * Uses service role to mutate public.client_integrations after server authorization.
 */
export async function configureClientIntegration(
  clientId: string,
  provider: IntegrationProvider,
  params: {
    property?: string;
    propertyId?: string;
    storeDomain?: string;
    account?: string;
    productsCount?: number;
    authMode?: "client_credentials" | "oauth_offline" | "custom_token";
    accessToken?: string;
    refreshToken?: string;
    clientSecret?: string;
    clientIdKey?: string;
    expiresInSeconds?: number;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = createAdminClient();

    // Fetch existing integration record to merge config_json and preserve unrelated fields (e.g. account_email)
    const { data: existingRow } = await admin
      .from("client_integrations")
      .select("config_json, external_account_id, credential_reference")
      .eq("client_id", clientId)
      .eq("provider", provider)
      .maybeSingle();

    const existingConfig = (existingRow?.config_json as Record<string, unknown>) || {};
    const config: IntegrationConfig = { ...existingConfig };
    let externalAccountId: string | null = existingRow?.external_account_id || null;
    let credentialReference: string | null = existingRow?.credential_reference || null;

    if (provider === "gsc") {
      if (params.property !== undefined) {
        externalAccountId = params.property.trim() || null;
        config.property = externalAccountId || undefined;
        if (externalAccountId) {
          config.property_type = externalAccountId.startsWith("sc-domain:") ? "domain" : "url_prefix";
        }
      }
      if (params.account !== undefined) {
        config.account_email = params.account.trim() || undefined;
      }
    } else if (provider === "ga4") {
      if (params.propertyId !== undefined) {
        externalAccountId = params.propertyId.trim() || null;
        config.property_id = externalAccountId || undefined;
      }
      if (params.property !== undefined) {
        config.property_name = params.property.trim() || undefined;
      }
      if (params.account !== undefined) {
        config.account_email = params.account.trim() || undefined;
      }
    } else if (provider === "shopify") {
      if (params.storeDomain !== undefined) {
        const normalized = normalizeShopifyDomain(params.storeDomain);
        if (!normalized) {
          return { success: false, error: "Invalid Shopify store domain format. Expected store.myshopify.com" };
        }
        externalAccountId = normalized;
        config.store_domain = normalized;
      }
      if (params.productsCount !== undefined) {
        config.products_count = params.productsCount;
      }

      // If credentials were provided (e.g. Mode A Organization Client Credentials or custom token)
      if (externalAccountId && (params.accessToken || params.clientSecret)) {
        const credId = await storeShopifyCredentials({
          clientId,
          storeDomain: externalAccountId,
          authMode: params.authMode || (params.clientSecret ? "client_credentials" : "custom_token"),
          accessToken: params.accessToken || "pending_token",
          refreshToken: params.refreshToken,
          clientSecret: params.clientSecret,
          clientIdKey: params.clientIdKey,
          expiresInSeconds: params.expiresInSeconds,
        });
        credentialReference = credId;
      }
    }

    // Upsert into client_integrations for (client_id, provider)
    const { error } = await admin
      .from("client_integrations")
      .upsert(
        {
          client_id: clientId,
          provider,
          status: "connected",
          external_account_id: externalAccountId,
          credential_reference: credentialReference,
          config_json: config as Record<string, string | number | undefined>,
          last_error: null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "client_id,provider" }
      );

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to configure integration";
    return { success: false, error: msg };
  }
}

/**
 * Triggers an integration sync by creating an asynchronous agent job (Phase 14 queue pattern).
 * Prevents duplicate syncs if an active job is already in flight.
 */
export async function syncClientIntegration(
  clientId: string,
  provider: IntegrationProvider
): Promise<{ success: boolean; jobId?: string; error?: string }> {
  try {
    const jobType = `${provider}_sync`;
    const agentType = "integration_sync";

    // 1. Check if active job already running/queued
    const existingJob = await getActiveJob(clientId, jobType);
    if (existingJob) {
      return { success: true, jobId: existingJob.id };
    }

    // 2. Fetch authoritative integration connection record from client_integrations
    const admin = createAdminClient();
    const { data: intRow } = await admin
      .from("client_integrations")
      .select("id, status, external_account_id, config_json")
      .eq("client_id", clientId)
      .eq("provider", provider)
      .maybeSingle();

    const config = (intRow?.config_json as Record<string, unknown>) || {};
    const authoritativeProperty = (config.property as string) || intRow?.external_account_id || undefined;
    const propertyType = (config.property_type as string) || (authoritativeProperty?.startsWith("sc-domain:") ? "domain" : authoritativeProperty ? "url_prefix" : undefined);

    // 3. Create agent job in public.agent_jobs
    // Input data provides authoritative property (strictly preserves url-prefix or domain, never forces sc-domain)
    const jobResult = await createAgentJob({
      clientId,
      agentType,
      jobType,
      priority: "medium",
      inputData: {
        provider,
        client_id: clientId,
        property: authoritativeProperty,
        property_type: propertyType,
        external_account_id: intRow?.external_account_id || authoritativeProperty,
        site_url: authoritativeProperty,
        requested_at: new Date().toISOString(),
      },
      deduplicate: true,
    });

    if (!jobResult) {
      return { success: false, error: "Failed to enqueue integration sync job" };
    }

    // IMPORTANT STATUS RULE:
    // client_integrations.status must represent connection health only ('connected' | 'disconnected' | 'error' | 'expired').
    // Do NOT mutate client_integrations.status to "syncing" or "action_required".
    // Transient sync state comes from Phase 14 agent_jobs ('queued' | 'running' | 'completed' | 'failed').

    return { success: true, jobId: jobResult.job.id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to initiate sync";
    return { success: false, error: msg };
  }
}
