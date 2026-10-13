import { createClient as createSupabaseClient } from "@supabase/supabase-js";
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

const adminSupabase = createSupabaseClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const WEXLEY_ID = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";

async function check() {
  const { data: r10000 } = await adminSupabase
    .from("rankings")
    .select("position, previous_position")
    .eq("client_id", WEXLEY_ID)
    .limit(10000);
  console.log("Fetched with limit 10000:", r10000?.length);
}

check();
