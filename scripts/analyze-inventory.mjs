import fs from "node:fs";

const inventory = JSON.parse(fs.readFileSync("supabase/verify/inventory_parsed.json", "utf-8"));

console.log(`Total tables audited: ${inventory.length}`);

const rlsDisabled = [];
const missingClientId = [];
const authenticatedWritable = [];
const anonAccessible = [];
const policyAudit = [];

for (const t of inventory) {
  // Check RLS
  if (!t.rls_enabled) {
    rlsDisabled.push(`${t.table_schema}.${t.table_name}`);
  }

  // Check client_id
  if (!t.has_client_id) {
    missingClientId.push(`${t.table_schema}.${t.table_name}`);
  }

  // Check grants
  const anonGrants = t.grants.filter((g) => g.grantee === "anon");
  if (anonGrants.length > 0) {
    anonAccessible.push({
      table: `${t.table_schema}.${t.table_name}`,
      grants: anonGrants.map((g) => g.privilege_type),
    });
  }

  const authWrites = t.grants.filter(
    (g) => g.grantee === "authenticated" && ["INSERT", "UPDATE", "DELETE"].includes(g.privilege_type)
  );
  if (authWrites.length > 0) {
    authenticatedWritable.push({
      table: `${t.table_schema}.${t.table_name}`,
      writes: authWrites.map((g) => g.privilege_type),
    });
  }

  // Policies analysis
  for (const p of t.policies) {
    policyAudit.push({
      table: `${t.table_schema}.${t.table_name}`,
      policy: p.policy_name,
      cmd: p.cmd,
      roles: p.roles,
      qual: p.qual,
      with_check: p.with_check,
    });
  }
}

console.log("\n=== 1. TABLES WITH RLS DISABLED ===");
console.log(rlsDisabled);

console.log("\n=== 2. TABLES MISSING client_id ===");
console.log(missingClientId);

console.log("\n=== 3. TABLES ACCESSIBLE TO ANON ===");
console.log(JSON.stringify(anonAccessible, null, 2));

console.log("\n=== 4. TABLES WRITABLE BY AUTHENTICATED ===");
console.log(JSON.stringify(authenticatedWritable, null, 2));

console.log("\n=== 5. COMPLETE TABLE LIST & STATUS ===");
for (const t of inventory) {
  const polCount = t.policies.length;
  console.log(`- ${t.table_schema}.${t.table_name}: RLS=${t.rls_enabled ? 'ON' : 'OFF'}, client_id=${t.has_client_id ? 'YES' : 'NO'}, policies=${polCount}`);
}
