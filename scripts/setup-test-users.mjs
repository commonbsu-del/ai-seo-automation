import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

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
const RAVENCRAFT_CLIENT_ID = "d0617076-ad17-4469-afdb-fd6534713380";

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log("Checking test accounts...");

  // 1. Ravencraft-only user
  const ravencraftEmail = "seo-ravencraft@brandsure.in";
  let { data: usersData } = await supabase.auth.admin.listUsers();
  let ravencraftUser = usersData?.users.find((u) => u.email === ravencraftEmail);

  if (!ravencraftUser) {
    console.log(`Creating test user ${ravencraftEmail}...`);
    const { data: created, error } = await supabase.auth.admin.createUser({
      email: ravencraftEmail,
      email_confirm: true,
      user_metadata: { full_name: "Ravencraft Test User" },
    });
    if (error) throw error;
    ravencraftUser = created.user;
    console.log(`Created ${ravencraftEmail} with ID: ${ravencraftUser.id}`);
  } else {
    console.log(`User ${ravencraftEmail} exists with ID: ${ravencraftUser.id}`);
  }

  // Ensure membership in Ravencraft ONLY
  const { data: existingMembers } = await supabase
    .from("client_members")
    .select("*")
    .eq("user_id", ravencraftUser.id);

  console.log("Existing memberships for ravencraft user:", existingMembers);

  // Upsert Ravencraft membership
  const { error: memberErr } = await supabase.from("client_members").upsert(
    {
      user_id: ravencraftUser.id,
      client_id: RAVENCRAFT_CLIENT_ID,
      role: "viewer",
      active: true,
    },
    { onConflict: "client_id,user_id" }
  );
  if (memberErr) console.error("Ravencraft member upsert error:", memberErr);
  else console.log("Ravencraft membership ensured (viewer).");

  // 2. No-membership test user
  const noMemberEmail = "seo-nomember@brandsure.in";
  let noMemberUser = usersData?.users.find((u) => u.email === noMemberEmail);

  if (!noMemberUser) {
    console.log(`Creating test user ${noMemberEmail}...`);
    const { data: created, error } = await supabase.auth.admin.createUser({
      email: noMemberEmail,
      email_confirm: true,
      user_metadata: { full_name: "No Membership Test User" },
    });
    if (error) throw error;
    noMemberUser = created.user;
    console.log(`Created ${noMemberEmail} with ID: ${noMemberUser.id}`);
  } else {
    console.log(`User ${noMemberEmail} exists with ID: ${noMemberUser.id}`);
  }

  // Ensure NO memberships exist for noMemberUser
  await supabase.from("client_members").delete().eq("user_id", noMemberUser.id);
  console.log("Ensured 0 memberships for no-member user.");

  console.log("All test identities are ready!");
}

main().catch(console.error);
