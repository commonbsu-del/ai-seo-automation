import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Database } from "@/lib/supabase/types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

/**
 * Gets the current authenticated user safely on the server using Supabase Auth.
 * Returns null if not authenticated.
 */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const isConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder");

  if (!isConfigured) {
    // In unconfigured development mode, provide fallback preview user
    return {
      id: "usr-1",
      email: "akhil@brandsure.example",
      displayName: "Akhil",
      avatarUrl: null,
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Fetch or fallback profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const displayName =
    profile?.display_name ||
    user.user_metadata?.full_name ||
    user.user_metadata?.display_name ||
    user.email?.split("@")[0] ||
    "User";

  return {
    id: user.id,
    email: user.email || "",
    displayName,
    avatarUrl: profile?.avatar_url || user.user_metadata?.avatar_url || null,
  };
}

/**
 * Enforces that a user is authenticated.
 * Redirects to /login?next=... if unauthenticated.
 */
export async function requireAuthenticatedUser(nextUrl?: string): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();

  if (!user) {
    const destination = nextUrl ? `/login?next=${encodeURIComponent(nextUrl)}` : "/login";
    redirect(destination);
  }

  return user;
}
