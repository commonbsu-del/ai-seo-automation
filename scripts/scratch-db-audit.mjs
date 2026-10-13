import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

// Load .env.local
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

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log("=== 1. CLIENTS ===");
  const { data: clients, error: cErr } = await supabase.from("clients").select("*");
  if (cErr) console.error("Clients err:", cErr);
  else console.log(JSON.stringify(clients, null, 2));

  console.log("=== 2. CLIENT MEMBERS ===");
  const { data: members, error: mErr } = await supabase
    .from("client_members")
    .select("client_id, user_id, role, active");
  if (mErr) console.error("Members err:", mErr);
  else console.log(JSON.stringify(members, null, 2));

  console.log("=== 3. PROFILES ===");
  const { data: profiles, error: pErr } = await supabase.from("profiles").select("*");
  if (pErr) console.error("Profiles err:", pErr);
  else console.log(JSON.stringify(profiles, null, 2));

  console.log("=== 4. AUTH USERS ===");
  const { data: authUsers, error: aErr } = await supabase.auth.admin.listUsers();
  if (aErr) console.error("Auth users err:", aErr);
  else {
    console.log(
      JSON.stringify(
        authUsers.users.map((u) => ({ id: u.id, email: u.email })),
        null,
        2
      )
    );
  }
}

main().catch(console.error);
