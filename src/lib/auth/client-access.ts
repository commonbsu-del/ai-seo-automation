import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./user";
import type { ClientRole } from "@/lib/supabase/types";

export const SELECTED_CLIENT_COOKIE = "brandsure_selected_client_id";

export interface AccessibleClient {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  websiteUrl: string | null;
  industry: string | null;
  status: string;
  role: ClientRole;
}

/**
 * Returns all clients that the currently authenticated user has access to.
 * Derives user ID strictly from the server Supabase session.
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
        industry: "Furniture",
        status: "Active",
        role: "agency_admin",
      },
      {
        id: "ravencraft",
        name: "Ravencraft",
        slug: "ravencraft",
        domain: "ravencraft.example",
        websiteUrl: "https://ravencraft.example",
        industry: "Furniture",
        status: "Active",
        role: "agency_manager",
      },
    ];
  }

  const user = await getCurrentUser();
  if (!user) return [];

  const supabase = await createClient();

  // Query user_client_access joined with clients
  const { data, error } = await supabase
    .from("user_client_access")
    .select(`
      role,
      clients (
        id,
        name,
        slug,
        domain,
        website_url,
        industry,
        status
      )
    `)
    .eq("user_id", user.id);

  if (error || !data) {
    return [];
  }

  const clients: AccessibleClient[] = [];

  for (const item of data) {
    const c = item.clients as unknown as {
      id: string;
      name: string;
      slug: string;
      domain: string | null;
      website_url: string | null;
      industry: string | null;
      status: string;
    } | null;
    if (c) {
      clients.push({
        id: c.id,
        name: c.name,
        slug: c.slug,
        domain: c.domain,
        websiteUrl: c.website_url,
        industry: c.industry,
        status: c.status,
        role: item.role as ClientRole,
      });
    }
  }

  return clients;
}

/**
 * Determines the currently active client workspace for the authenticated user.
 * 1. Checks the selected client cookie.
 * 2. Re-verifies membership in user_client_access.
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

  // Default to first accessible client
  return accessibleClients[0];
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
