import fs from "node:fs";

const inv = JSON.parse(fs.readFileSync("supabase/verify/inventory_parsed.json", "utf-8"));

for (const t of inv) {
  for (const p of t.policies) {
    // Check if policy allows authenticated
    const hasAuth = p.roles.includes("authenticated") || p.roles.includes("public");
    if (hasAuth) {
      const usesClientAccess = (p.qual && p.qual.includes("has_client_access")) || (p.with_check && p.with_check.includes("has_client_access"));
      const isProfile = t.table_name === "profiles";
      if (!usesClientAccess && !isProfile) {
        console.log(`POTENTIAL POLICY ISSUE: ${t.table_name} -> ${p.policy_name} (${p.cmd})`);
        console.log(`  Roles: ${JSON.stringify(p.roles)}`);
        console.log(`  QUAL: ${p.qual}`);
        console.log(`  CHECK: ${p.with_check}\n`);
      }
    }
  }
}
