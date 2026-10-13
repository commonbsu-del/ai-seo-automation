import crypto from "crypto";

const SHOPIFY_DOMAIN_REGEX = /^[a-z0-9][a-z0-9\-]*\.myshopify\.com$/;

/**
 * Normalizes and validates a Shopify store domain string.
 * Strips protocol, trailing slashes, paths, and query parameters.
 * Automatically appends .myshopify.com if only the store handle was provided.
 * Rejects invalid characters, ports, and external domains.
 */
export function normalizeShopifyDomain(raw: string): string | null {
  if (!raw || typeof raw !== "string") return null;

  let cleaned = raw.trim().toLowerCase();

  // Strip protocol
  cleaned = cleaned.replace(/^https?:\/\//, "");

  // Reject ports, query parameters, or hashes
  if (cleaned.includes(":") || cleaned.includes("?") || cleaned.includes("#")) {
    return null;
  }

  // Allow optional trailing slash, but reject paths
  if (cleaned.includes("/")) {
    const parts = cleaned.split("/").filter(Boolean);
    if (parts.length > 1) {
      return null;
    }
    cleaned = parts[0] || "";
  }

  // If handle only, append .myshopify.com
  if (!cleaned.includes(".")) {
    cleaned = `${cleaned}.myshopify.com`;
  }

  if (!SHOPIFY_DOMAIN_REGEX.test(cleaned)) {
    return null;
  }

  return cleaned;
}

/**
 * Generates a cryptographically secure random state token for OAuth.
 */
export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Prepares the query string for Shopify OAuth HMAC verification.
 * Per Shopify documentation:
 * 1. Remove `hmac` and `signature` keys.
 * 2. Sort remaining keys lexicographically.
 * 3. Join with `&` in `key=value` format (handling array parameters if any).
 */
export function buildHmacVerificationString(params: Record<string, string | string[] | undefined>): string {
  const keys = Object.keys(params)
    .filter((k) => k !== "hmac" && k !== "signature")
    .sort();

  const pairs: string[] = [];
  for (const key of keys) {
    const val = params[key];
    if (val !== undefined && val !== null) {
      if (Array.isArray(val)) {
        pairs.push(`${key}=${val.join(",")}`);
      } else {
        pairs.push(`${key}=${val}`);
      }
    }
  }

  return pairs.join("&");
}
