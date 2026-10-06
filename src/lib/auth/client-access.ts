import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, type AuthenticatedUser } from "./user";
import type { ClientRole } from "@/lib/supabase/types";

export const SELECTED_CLIENT_COOKIE = "brandsure_selected_client_id";

export interface AccessibleClient {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  websiteUrl: string | null;
  timezone?: string | null;
  industry: string | null;
  status: string;
  role: ClientRole;
}

export interface ActiveClientContext {
  user: AuthenticatedUser;
  client: AccessibleClient;
  role: ClientRole;
  accessibleClients: AccessibleClient[];
}

/**
 * Returns all clients that the currently authenticated user has access to.
 * Derives user ID strictly from the server Supabase session.
 * Excludes archived workspaces and filters inactive workspaces based on role.
 */
export async function getAccessibleClients(): Promise<AccessibleClient[]> {
  const isConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder");

  if (!isConfigured) {
    // In unconfigured development mode, provide fallback workspace list
    return [
      {
        id: "wexley",
        name: "Wexley",
        slug: "wexley",
        domain: "wexley.in",
        websiteUrl: "https://wexley.in",
        timezone: "Asia/Kolkata",
        industry: "Furniture",
        status: "active",
        role: "agency_admin",
      },
      {
        id: "ravencraft",
        name: "Ravencraft",
        slug: "ravencraft",
        domain: "ravencraft.example",
        websiteUrl: "https://ravencraft.example",
        timezone: "Asia/Kolkata",
        industry: "Furniture",
        status: "active",
        role: "agency_manager",
      },
    ];
  }

  const user = await getCurrentUser();
  if (!user) return [];

  const supabase = await createClient();

  // Query client_members joined with clients
  const { data, error } = await supabase
    .from("client_members")
    .select(`
      role,
      clients (
        id,
        name,
        slug,
        website_url,
        timezone,
        status
      )
    `)
    .eq("user_id", user.id)
    .eq("active", true);

  if (error || !data) {
    return [];
  }

  const clients: AccessibleClient[] = [];

  for (const item of data) {
    const c = item.clients as unknown as {
      id: string;
      name: string;
      slug: string;
      website_url: string | null;
      timezone: string | null;
      status: string;
    } | null;

    if (c) {
      const clientStatus = (c.status || "active").toLowerCase();
      const userRole = item.role as ClientRole;

      // Inactive & Archived Workspace Rules (Step 35):
      // - Archived workspaces are strictly inaccessible for normal client context.
      // - Inactive workspaces are only accessible to agency admins.
      if (clientStatus === "archived") {
        continue;
      }
      if (clientStatus === "inactive" && userRole !== "agency_admin") {
        continue;
      }

      let domain: string | null = null;
      try {
        if (c.website_url) {
          const urlStr = c.website_url.startsWith("http") ? c.website_url : `https://${c.website_url}`;
          domain = new URL(urlStr).hostname;
        }
      } catch {
        domain = c.website_url;
      }

      clients.push({
        id: c.id,
        name: c.name,
        slug: c.slug,
        domain,
        websiteUrl: c.website_url,
        timezone: c.timezone || "Asia/Kolkata",
        industry: null,
        status: c.status,
        role: userRole,
      });
    }
  }

  return clients;
}

/**
 * Determines the currently active client workspace for the authenticated user.
 * 1. Checks the selected client cookie (preference only).
 * 2. Re-verifies membership in accessibleClients.
 * 3. Falls back to first accessible client if cookie is missing/invalid.
 * 4. Returns null if user has 0 accessible clients.
 */
export async function getCurrentClient(): Promise<AccessibleClient | null> {
  const accessibleClients = await getAccessibleClients();
  if (accessibleClients.length === 0) {
    return null;
  }

  const cookieStore = await cookies();
  const selectedClientId = cookieStore.get(SELECTED_CLIENT_COOKIE)?.value;

  if (selectedClientId) {
    // Re-verify strictly: Is this client ID or slug in the user's accessible clients?
    const matched = accessibleClients.find(
      (c) => c.id === selectedClientId || c.slug === selectedClientId
    );
    if (matched) {
      return matched;
    }
  }

  // Default to first accessible client (Case A / Case B fallback / Case D fallback)
  return accessibleClients[0];
}

/**
 * Resolves full active client context on the server.
 * Returns null if user is unauthenticated or has 0 accessible clients.
 */
export async function getActiveClientContext(): Promise<ActiveClientContext | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const accessibleClients = await getAccessibleClients();
  if (accessibleClients.length === 0) return null;

  const client = await getCurrentClient();
  if (!client) return null;

  return {
    user,
    client,
    role: client.role,
    accessibleClients,
  };
}

/**
 * Returns just the active client ID if available.
 */
export async function getActiveClientId(): Promise<string | null> {
  const client = await getCurrentClient();
  return client?.id || null;
}

/**
 * Requires an active client context on the server.
 * Redirects to /login if unauthenticated, or to /clients if user has 0 accessible clients.
 */
export async function requireActiveClient(): Promise<ActiveClientContext> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const accessibleClients = await getAccessibleClients();
  if (accessibleClients.length === 0) {
    redirect("/clients?notice=no_client_workspace");
  }

  const client = await getCurrentClient();
  if (!client) {
    redirect("/clients?notice=no_client_workspace");
  }

  return {
    user,
    client,
    role: client.role,
    accessibleClients,
  };
}

/**
 * Utility helper to execute a client-scoped operation with the server-validated active client ID.
 */
export async function withActiveClient<T>(fn: (clientId: string) => Promise<T>): Promise<T> {
  const ctx = await requireActiveClient();
  return fn(ctx.client.id);
}

/**
 * Enforces that the current authenticated user has access to a specific client.
 * Client ID can be UUID or unique slug.
 */
export async function requireClientAccess(clientIdOrSlug: string): Promise<AccessibleClient> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/clients/${clientIdOrSlug}`)}`);
  }

  const accessibleClients = await getAccessibleClients();
  const client = accessibleClients.find(
    (c) => c.id === clientIdOrSlug || c.slug === clientIdOrSlug
  );

  if (!client) {
    // Forbidden cross-client access attempt
    redirect("/clients?error=unauthorized_client_access");
  }

  return client;
}

/**
 * Enforces that the current authenticated user has a specific role for the client.
 */
export async function requireClientRole(
  clientIdOrSlug: string,
  allowedRoles: ClientRole[]
): Promise<AccessibleClient> {
  const client = await requireClientAccess(clientIdOrSlug);

  if (!allowedRoles.includes(client.role)) {
    redirect(`/clients/${client.slug}?error=insufficient_permissions`);
  }

  return client;
}
