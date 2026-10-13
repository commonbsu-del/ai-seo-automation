import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
      const idx = trimmed.indexOf("=");
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      process.env[key] = val;
    }
  }
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  console.log("--- Inspecting clients ---");
  const { data: clients, error: errClients } = await supabase
    .from("clients")
    .select("id, name, domain");
  console.log("Clients:", clients, "error:", errClients);

  console.log("\n--- Inspecting client_integrations ---");
  const { data, error } = await supabase.from("client_integrations").select("*");
  if (error) {
    console.error("Error selecting client_integrations:", error);
  } else {
    console.log(`Found ${data?.length} rows in client_integrations:`);
    console.log(JSON.stringify(data, null, 2));
  }

  // Let's also check table schema for client_integrations, or other tables related to integration/credentials
  console.log("\n--- Checking any other tables containing integration / connection / credential ---");
  // We can query pg_tables via rpc if exists or test common names
  const testTables = [
    "client_integrations",
    "integrations",
    "client_settings",
    "client_credentials",
    "oauth_connections",
    "google_connections",
    "shopify_connections",
    "sync_runs"
  ];
  for (const t of testTables) {
    const { data: tData, error: tErr } = await supabase.from(t).select("count").limit(1);
    if (!tErr) {
      console.log(`Table exists: ${t}`);
    } else {
      console.log(`Table ${t} error: ${tErr.message}`);
    }
  }
}

main().catch(console.error);
