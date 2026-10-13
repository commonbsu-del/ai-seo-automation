/**
 * Wexley Shopify Credential Migration Script
 *
 * Securely vaults Wexley's Shopify credentials into public.client_integration_credentials
 * using AES-256-GCM encryption with SHOPIFY_ENCRYPTION_KEY.
 *
 * Does not expose plaintext secrets in output or logs.
 */

import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// 1. Load environment variables
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
      const idx = trimmed.indexOf("=");
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SHOPIFY_ENCRYPTION_KEY = process.env.SHOPIFY_ENCRYPTION_KEY;

if (!SUPABASE_URL || !SERVICE_KEY || !SHOPIFY_ENCRYPTION_KEY) {
  console.error("Missing mandatory environment variables (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SHOPIFY_ENCRYPTION_KEY)");
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY);

const WEXLEY_CLIENT_ID = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";
const WEXLEY_STORE_DOMAIN = "10ncab-se.myshopify.com";

function getDerivedKey(keyString) {
  if (/^[0-9a-fA-F]{64}$/.test(keyString)) return Buffer.from(keyString, "hex");
  if (/^[A-Za-z0-9+/]{43}=?$/.test(keyString)) return Buffer.from(keyString, "base64");
  const rawBuf = Buffer.from(keyString, "utf-8");
  if (rawBuf.length === 32) return rawBuf;
  throw new Error("Invalid key length. Must be 256 bits.");
}

function encryptSecret(plaintext) {
  if (!plaintext) return null;
  const key = getDerivedKey(SHOPIFY_ENCRYPTION_KEY);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    iv: iv.toString("hex"),
    ciphertext: ciphertext.toString("hex"),
    tag: tag.toString("hex"),
    version: 1,
  });
}

async function run() {
  console.log("=================================================================");
  console.log("WEXLEY SHOPIFY CREDENTIAL MIGRATION");
  console.log("=================================================================\n");

  // Check existing credentials in vault
  const { data: existingCred } = await admin
    .from("client_integration_credentials")
    .select("id, client_id, auth_mode, store_domain, token_expires_at, updated_at")
    .eq("client_id", WEXLEY_CLIENT_ID)
    .eq("provider", "shopify")
    .maybeSingle();

  if (existingCred) {
    console.log(`[STATUS] Existing encrypted credential record found for Wexley:`);
    console.log(`  - Record ID: ${existingCred.id}`);
    console.log(`  - Auth Mode: ${existingCred.auth_mode}`);
    console.log(`  - Store: ${existingCred.store_domain}`);
    console.log(`  - Token Expires At: ${existingCred.token_expires_at || "Never (custom/offline)"}`);
    console.log(`  - Last Updated: ${existingCred.updated_at}\n`);
  } else {
    console.log(`[STATUS] No encrypted credential currently exists in client_integration_credentials for Wexley.`);
  }

  // Check inputs from environment or CLI arguments
  const args = process.argv.slice(2);
  let clientIdKey = process.env.WEXLEY_SHOPIFY_CLIENT_ID || process.env.SHOPIFY_CLIENT_ID;
  let clientSecret = process.env.WEXLEY_SHOPIFY_CLIENT_SECRET || process.env.SHOPIFY_CLIENT_SECRET;
  let accessToken = process.env.WEXLEY_SHOPIFY_ACCESS_TOKEN || process.env.SHOPIFY_ACCESS_TOKEN;
  let authMode = "client_credentials";

  for (const arg of args) {
    if (arg.startsWith("--client-id=")) clientIdKey = arg.split("=")[1];
    if (arg.startsWith("--client-secret=")) clientSecret = arg.split("=")[1];
    if (arg.startsWith("--access-token=")) accessToken = arg.split("=")[1];
    if (arg.startsWith("--auth-mode=")) authMode = arg.split("=")[1];
  }

  if (accessToken && !clientSecret && !clientIdKey) {
    authMode = "custom_token";
  }

  if (!clientIdKey && !clientSecret && !accessToken) {
    console.log("[INFO] No Shopify credentials found in .env.local or environment.");
    console.log("To vault Wexley's credentials securely without exposing secrets on the command line:");
    console.log("  1. Add to .env.local (choose Option A or Option B):");
    console.log("     # Option A — Organization Client Credentials Grant (Recommended):");
    console.log("     SHOPIFY_CLIENT_ID=your_shopify_app_client_id");
    console.log("     SHOPIFY_CLIENT_SECRET=your_shopify_app_client_secret");
    console.log("");
    console.log("     # Option B — Direct Custom Admin Access Token (Alternative):");
    console.log("     SHOPIFY_ACCESS_TOKEN=shpat_your_admin_access_token");
    console.log("");
    console.log("  2. Re-run migration:");
    console.log("     node --env-file=.env.local scripts/migrate-wexley-credentials.mjs");
    console.log("\n[VERIFICATION] Existing fallback will serve legacy token until cutover.");
    return;
  }

  console.log(`[VAULTING] Encrypting and persisting credentials for store: ${WEXLEY_STORE_DOMAIN} (auth_mode: ${authMode})...`);

  const encryptedAccess = encryptSecret(accessToken);
  const encryptedSecret = encryptSecret(clientSecret);

  const { data: inserted, error: insErr } = await admin
    .from("client_integration_credentials")
    .upsert(
      {
        client_id: WEXLEY_CLIENT_ID,
        provider: "shopify",
        auth_mode: authMode,
        store_domain: WEXLEY_STORE_DOMAIN,
        encrypted_access_token: encryptedAccess,
        encrypted_client_secret: encryptedSecret,
        client_id_key: clientIdKey || null,
        scopes: ["read_products"],
        refresh_locked_until: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "client_id,provider" }
    )
    .select("id")
    .single();

  if (insErr) {
    console.error(`[ERROR] Failed to vault credentials: ${insErr.message}`);
    process.exit(1);
  }

  console.log(`[SUCCESS] Credentials securely encrypted with AES-256-GCM. Credential ID: ${inserted.id}`);

  // Update client_integrations reference
  await admin
    .from("client_integrations")
    .update({
      credential_reference: inserted.id,
      updated_at: new Date().toISOString(),
    })
    .eq("client_id", WEXLEY_CLIENT_ID)
    .eq("provider", "shopify");

  console.log(`[SUCCESS] Updated client_integrations for Wexley with credential_reference: ${inserted.id}`);
}

run().catch(e => {
  console.error("Migration error:", e);
  process.exit(1);
});
