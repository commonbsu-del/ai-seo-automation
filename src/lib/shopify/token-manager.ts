import { createAdminClient } from "@/lib/supabase/admin";
import { encryptSecret, decryptSecret } from "./crypto";

export interface ValidShopifyTokenResult {
  token: string;
  storeDomain: string;
  authMode: "client_credentials" | "oauth_offline" | "custom_token";
  scopes?: string[];
}

export interface StoreCredentialParams {
  clientId: string;
  storeDomain: string;
  authMode: "client_credentials" | "oauth_offline" | "custom_token";
  accessToken?: string;
  refreshToken?: string;
  clientSecret?: string;
  clientIdKey?: string;
  expiresInSeconds?: number;
  scopes?: string[];
}

// In-flight refresh locks by clientId within this process to prevent redundant local duplicate renewals
const inFlightRefreshes = new Map<string, Promise<ValidShopifyTokenResult>>();

// Configurable safety buffer before token expiration (5 minutes in milliseconds)
const EXPIRY_BUFFER_MS = 5 * 60 * 1000;
// Distributed lock lease duration (30 seconds in milliseconds)
const DISTRIBUTED_LOCK_LEASE_MS = 30 * 1000;

/**
 * Stores encrypted Shopify credentials for a client in the server-only vault.
 */
export async function storeShopifyCredentials(params: StoreCredentialParams): Promise<string> {
  const admin = createAdminClient();

  const encryptedAccessToken = params.accessToken ? encryptSecret(params.accessToken) : null;
  const encryptedRefreshToken = params.refreshToken ? encryptSecret(params.refreshToken) : null;
  const encryptedClientSecret = params.clientSecret ? encryptSecret(params.clientSecret) : null;

  const tokenExpiresAt =
    params.expiresInSeconds !== undefined && params.expiresInSeconds > 0
      ? new Date(Date.now() + params.expiresInSeconds * 1000).toISOString()
      : null;

  const { data, error } = await admin
    .from("client_integration_credentials")
    .upsert(
      {
        client_id: params.clientId,
        provider: "shopify",
        auth_mode: params.authMode,
        store_domain: params.storeDomain,
        encrypted_access_token: encryptedAccessToken,
        encrypted_refresh_token: encryptedRefreshToken,
        encrypted_client_secret: encryptedClientSecret,
        client_id_key: params.clientIdKey || null,
        token_expires_at: tokenExpiresAt,
        scopes: params.scopes || ["read_products"],
        refresh_locked_until: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "client_id,provider" }
    )
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`Failed to store encrypted Shopify credentials: ${error?.message || "Unknown error"}`);
  }

  // Update client_integrations with non-sensitive reference and config
  await admin
    .from("client_integrations")
    .upsert(
      {
        client_id: params.clientId,
        provider: "shopify",
        status: "connected",
        external_account_id: params.storeDomain,
        credential_reference: data.id,
        config_json: {
          store_domain: params.storeDomain,
          auth_mode: params.authMode,
          scopes: params.scopes || ["read_products"],
        },
        last_error: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "client_id,provider" }
    );

  return data.id;
}

/**
 * Releases any active distributed refresh lock for a client.
 */
async function releaseDistributedLock(clientId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin
      .from("client_integration_credentials")
      .update({ refresh_locked_until: null })
      .eq("client_id", clientId)
      .eq("provider", "shopify");
  } catch {
    // Non-fatal cleanup
  }
}

/**
 * Retrieves a valid Shopify access token for a given client ID.
 * Transparently handles expiry checks, client-credentials re-generation, and offline OAuth refresh token rotation.
 * Employs distributed lease locking and optimistic concurrency checks across server processes.
 */
export async function getValidShopifyToken(clientId: string): Promise<ValidShopifyTokenResult> {
  // If an active refresh is already running in this local Node process for this client, await it
  const activePromise = inFlightRefreshes.get(clientId);
  if (activePromise) {
    return activePromise;
  }

  const refreshPromise = (async (): Promise<ValidShopifyTokenResult> => {
    try {
      const admin = createAdminClient();

      // 1. Fetch integration row
      const { data: intRow, error: intError } = await admin
        .from("client_integrations")
        .select("id, status, external_account_id, credential_reference, config_json")
        .eq("client_id", clientId)
        .eq("provider", "shopify")
        .maybeSingle();

      if (intError || !intRow) {
        throw new Error("Shopify integration not found for this client");
      }

      if (intRow.status !== "connected") {
        throw new Error(`Shopify integration is ${intRow.status}. Please reconnect.`);
      }

      const storeDomain = (intRow.config_json as Record<string, unknown>)?.store_domain as string || intRow.external_account_id;
      if (!storeDomain) {
        throw new Error("Shopify store domain is missing from integration configuration");
      }

      // 2. Fetch encrypted credentials
      let { data: credRow } = await admin
        .from("client_integration_credentials")
        .select("*")
        .eq("client_id", clientId)
        .eq("provider", "shopify")
        .maybeSingle();

      // Legacy fallback for Wexley if credentials not yet migrated into client_integration_credentials
      if (!credRow) {
        const legacyToken = process.env.SHOPIFY_ACCESS_TOKEN || process.env.WEXLEY_SHOPIFY_ACCESS_TOKEN;
        if (legacyToken) {
          return {
            token: legacyToken,
            storeDomain,
            authMode: "custom_token",
            scopes: ["read_products"],
          };
        }
        throw new Error("Shopify credentials not found. Authorization required.");
      }

      const isTokenExpiring = (row: typeof credRow): boolean => {
        if (!row || !row.encrypted_access_token) return true;
        if (!row.token_expires_at) return false;
        return new Date(row.token_expires_at).getTime() - Date.now() <= EXPIRY_BUFFER_MS;
      };

      // If token is still valid, decrypt and return immediately
      if (!isTokenExpiring(credRow) && credRow.encrypted_access_token) {
        const token = decryptSecret(credRow.encrypted_access_token);
        return {
          token,
          storeDomain,
          authMode: credRow.auth_mode as "client_credentials" | "oauth_offline" | "custom_token",
          scopes: credRow.scopes || ["read_products"],
        };
      }

      // Concurrency check: is another process currently holding an active lease?
      const nowMs = Date.now();
      const isLockedByOther = credRow.refresh_locked_until && new Date(credRow.refresh_locked_until).getTime() > nowMs;

      if (isLockedByOther) {
        // Poll up to 5 times (total ~2.5s) waiting for the other worker to finish refreshing
        for (let attempt = 0; attempt < 5; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          const { data: polledCred } = await admin
            .from("client_integration_credentials")
            .select("*")
            .eq("client_id", clientId)
            .eq("provider", "shopify")
            .maybeSingle();

          if (polledCred) {
            // Check if the other worker completed renewal
            if (!isTokenExpiring(polledCred) && polledCred.encrypted_access_token) {
              return {
                token: decryptSecret(polledCred.encrypted_access_token),
                storeDomain,
                authMode: polledCred.auth_mode as "client_credentials" | "oauth_offline" | "custom_token",
                scopes: polledCred.scopes || ["read_products"],
              };
            }
            // Check if lock expired or cleared
            const lockStillActive = polledCred.refresh_locked_until && new Date(polledCred.refresh_locked_until).getTime() > Date.now();
            if (!lockStillActive) {
              credRow = polledCred;
              break;
            }
          }
        }
      }

      // Re-check after polling
      if (!isTokenExpiring(credRow) && credRow.encrypted_access_token) {
        return {
          token: decryptSecret(credRow.encrypted_access_token),
          storeDomain,
          authMode: credRow.auth_mode as "client_credentials" | "oauth_offline" | "custom_token",
          scopes: credRow.scopes || ["read_products"],
        };
      }

      // Acquire distributed lease lock using compare-and-swap on version
      const lockUntil = new Date(Date.now() + DISTRIBUTED_LOCK_LEASE_MS).toISOString();
      const currentVersion = credRow.version || 1;

      const { data: lockRow, error: lockErr } = await admin
        .from("client_integration_credentials")
        .update({ refresh_locked_until: lockUntil })
        .eq("client_id", clientId)
        .eq("provider", "shopify")
        .eq("version", currentVersion)
        .select("*")
        .maybeSingle();

      if (lockErr || !lockRow) {
        // CAS conflict: another worker acquired or updated concurrently. Re-fetch current state.
        const { data: freshCred } = await admin
          .from("client_integration_credentials")
          .select("*")
          .eq("client_id", clientId)
          .eq("provider", "shopify")
          .maybeSingle();

        if (freshCred && !isTokenExpiring(freshCred) && freshCred.encrypted_access_token) {
          return {
            token: decryptSecret(freshCred.encrypted_access_token),
            storeDomain,
            authMode: freshCred.auth_mode as "client_credentials" | "oauth_offline" | "custom_token",
            scopes: freshCred.scopes || ["read_products"],
          };
        }
      }

      const activeCred = lockRow || credRow;
      const authMode = activeCred.auth_mode as "client_credentials" | "oauth_offline" | "custom_token";

      try {
        // -----------------------------------------------------------------
        // MODE A: Organization Client Credentials Renewal
        // -----------------------------------------------------------------
        if (authMode === "client_credentials") {
          const clientSecret = activeCred.encrypted_client_secret
            ? decryptSecret(activeCred.encrypted_client_secret)
            : process.env.SHOPIFY_CLIENT_SECRET;
          const clientIdKey = activeCred.client_id_key || process.env.SHOPIFY_CLIENT_ID;

          if (!clientIdKey || !clientSecret) {
            throw new Error("Missing client_id or client_secret for organization credentials grant");
          }

          const res = await fetch(`https://${storeDomain}/admin/oauth/access_token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              grant_type: "client_credentials",
              client_id: clientIdKey,
              client_secret: clientSecret,
            }),
          });

          if (!res.ok) {
            const errText = await res.text().catch(() => "");
            if (res.status === 401) {
              // Revoked/invalid credentials: mark expired
              await admin
                .from("client_integrations")
                .update({ status: "expired", last_error: "Client credentials expired or revoked", updated_at: new Date().toISOString() })
                .eq("client_id", clientId)
                .eq("provider", "shopify");
              throw new Error("Client credentials revoked or invalid (HTTP 401)");
            } else if (res.status === 429) {
              // Rate limited: DO NOT mark integration expired!
              throw new Error(`Shopify rate limit reached during token refresh (HTTP 429): ${errText}`);
            }
            throw new Error(`Failed to renew client credentials token (${res.status}): ${errText}`);
          }

          const tokenData = await res.json();
          const newAccessToken = tokenData.access_token;
          const expiresIn = tokenData.expires_in || 86400;

          // Persist fresh token, bump version, and release lock atomically
          const nextVersion = currentVersion + 1;
          const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
          const newEncryptedToken = encryptSecret(newAccessToken);

          await admin
            .from("client_integration_credentials")
            .update({
              encrypted_access_token: newEncryptedToken,
              token_expires_at: tokenExpiresAt,
              version: nextVersion,
              refresh_locked_until: null,
              scopes: tokenData.scope ? tokenData.scope.split(",") : activeCred.scopes || ["read_products"],
              updated_at: new Date().toISOString(),
            })
            .eq("client_id", clientId)
            .eq("provider", "shopify");

          return {
            token: newAccessToken,
            storeDomain,
            authMode: "client_credentials",
            scopes: tokenData.scope ? tokenData.scope.split(",") : activeCred.scopes || ["read_products"],
          };
        }

        // -----------------------------------------------------------------
        // MODE B: Merchant Offline OAuth Refresh Token Rotation
        // -----------------------------------------------------------------
        if (authMode === "oauth_offline" && activeCred.encrypted_refresh_token) {
          const refreshToken = decryptSecret(activeCred.encrypted_refresh_token);
          const clientIdKey = activeCred.client_id_key || process.env.SHOPIFY_CLIENT_ID;
          const clientSecret = activeCred.encrypted_client_secret
            ? decryptSecret(activeCred.encrypted_client_secret)
            : process.env.SHOPIFY_CLIENT_SECRET;

          if (!clientIdKey || !clientSecret) {
            throw new Error("Missing app client_id or client_secret for refresh token grant");
          }

          const res = await fetch(`https://${storeDomain}/admin/oauth/access_token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              grant_type: "refresh_token",
              client_id: clientIdKey,
              client_secret: clientSecret,
              refresh_token: refreshToken,
            }),
          });

          if (!res.ok) {
            const errText = await res.text().catch(() => "");
            if (res.status === 401) {
              await admin
                .from("client_integrations")
                .update({ status: "expired", last_error: "OAuth token refresh revoked or expired", updated_at: new Date().toISOString() })
                .eq("client_id", clientId)
                .eq("provider", "shopify");
              throw new Error("OAuth refresh token revoked or expired (HTTP 401)");
            } else if (res.status === 429) {
              throw new Error(`Shopify rate limit reached during refresh token rotation (HTTP 429): ${errText}`);
            }
            throw new Error(`Failed to rotate refresh token (${res.status}): ${errText}`);
          }

          const tokenData = await res.json();
          const newAccessToken = tokenData.access_token;
          const newRefreshToken = tokenData.refresh_token || refreshToken;
          const expiresIn = tokenData.expires_in || 86400;

          const nextVersion = currentVersion + 1;
          const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
          const newEncryptedToken = encryptSecret(newAccessToken);
          const newEncryptedRefresh = encryptSecret(newRefreshToken);

          await admin
            .from("client_integration_credentials")
            .update({
              encrypted_access_token: newEncryptedToken,
              encrypted_refresh_token: newEncryptedRefresh,
              token_expires_at: tokenExpiresAt,
              version: nextVersion,
              refresh_locked_until: null,
              scopes: tokenData.scope ? tokenData.scope.split(",") : activeCred.scopes || ["read_products"],
              updated_at: new Date().toISOString(),
            })
            .eq("client_id", clientId)
            .eq("provider", "shopify");

          return {
            token: newAccessToken,
            storeDomain,
            authMode: "oauth_offline",
            scopes: tokenData.scope ? tokenData.scope.split(",") : activeCred.scopes || ["read_products"],
          };
        }

        // If custom_token or static token without refresh mechanism
        if (activeCred.encrypted_access_token) {
          await releaseDistributedLock(clientId);
          const token = decryptSecret(activeCred.encrypted_access_token);
          return {
            token,
            storeDomain,
            authMode,
            scopes: activeCred.scopes || ["read_products"],
          };
        }

        throw new Error("No valid access token available and no refresh credentials configured.");
      } catch (err) {
        // Release lock on error so subsequent requests are not blocked
        await releaseDistributedLock(clientId);
        throw err;
      }
    } finally {
      inFlightRefreshes.delete(clientId);
    }
  })();

  inFlightRefreshes.set(clientId, refreshPromise);
  return refreshPromise;
}

/**
 * Revokes and deletes stored Shopify credentials for a client.
 */
export async function revokeShopifyCredentials(clientId: string): Promise<void> {
  const admin = createAdminClient();

  await admin
    .from("client_integration_credentials")
    .delete()
    .eq("client_id", clientId)
    .eq("provider", "shopify");

  await admin
    .from("client_integrations")
    .update({
      status: "disconnected",
      credential_reference: null,
      last_error: null,
      updated_at: new Date().toISOString(),
    })
    .eq("client_id", clientId)
    .eq("provider", "shopify");
}
