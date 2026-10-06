/**
 * Environment variable validation helper.
 * Validates required public environment variables on client/server startup.
 */

export function validateEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const missing: string[] = [];

  if (!url || url.includes("placeholder")) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!publishableKey || publishableKey.includes("placeholder")) {
    missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)");
  }

  if (missing.length > 0) {
    console.warn(
      `[Env Warning] Missing or unconfigured environment variables: ${missing.join(", ")}`
    );
  }

  return {
    isValid: missing.length === 0,
    missing,
  };
}
