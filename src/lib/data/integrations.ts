import { createClient } from "@/lib/supabase/server";
import type { ClientDataSource, ConnectionState, IntegrationProvider } from "@/data/mock-integrations";
import { formatDisplayDate } from "./shared";

interface IntegrationConfig {
  property?: string;
  property_id?: string;
  store_domain?: string;
  products_count?: number;
  account_email?: string;
}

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
 * Fetches sanitized, client-scoped integration connections from public.client_integrations
 * Strictly excludes credential_reference and secret tokens from returning to frontend.
 */
export async function getClientIntegrations(clientId: string): Promise<ClientDataSource[]> {
  const supabase = await createClient();

  // Explicitly select only non-sensitive metadata columns
  const { data, error } = await supabase
    .from("client_integrations")
    .select("id, client_id, provider, status, external_account_id, config_json, last_sync_at, last_sync_status, last_error, created_at")
    .eq("client_id", clientId)
    .order("provider", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((row) => {
    const provider = (row.provider?.toLowerCase() || "gsc") as IntegrationProvider;
    const meta = PROVIDER_METADATA[provider] || {
      name: row.provider,
      subtitle: "External data source connection",
    };

    const config = (row.config_json as unknown as IntegrationConfig) || {};

    let state: ConnectionState = "Disconnected";
    const statusLower = (row.status || "").toLowerCase();
    if (statusLower === "connected" || statusLower === "active") {
      state = "Connected";
    } else if (statusLower === "syncing") {
      state = "Syncing";
    } else if (statusLower === "error" || row.last_sync_status === "failed") {
      state = "Error";
    } else if (statusLower === "action_required") {
      state = "Action Required";
    }

    return {
      id: row.id,
      clientId: row.client_id,
      provider,
      name: meta.name,
      subtitle: meta.subtitle,
      status: state,
      statusMessage: row.last_error || undefined,
      account: config.account_email || row.external_account_id || undefined,
      property: config.property || (provider === "gsc" ? row.external_account_id || undefined : undefined),
      propertyId: config.property_id || undefined,
      storeDomain: config.store_domain || (provider === "shopify" ? row.external_account_id || undefined : undefined),
      productsCount: config.products_count,
      lastSync: row.last_sync_at ? formatDisplayDate(row.last_sync_at) : "Never synced",
      lastSuccessfulSync: row.last_sync_at ? formatDisplayDate(row.last_sync_at) : undefined,
      connectedAt: formatDisplayDate(row.created_at),
    };
  });
}
