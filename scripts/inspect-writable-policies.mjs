import fs from "node:fs";

const inv = JSON.parse(fs.readFileSync("supabase/verify/inventory_parsed.json", "utf-8"));

const writeTables = [
  "agent_jobs",
  "products",
  "seo_approval_history",
  "seo_approvals",
  "seo_manager_conversations",
  "seo_manager_messages",
  "seo_manager_notifications",
  "seo_notification_user_states",
  "seo_opportunities",
  "seo_task_history",
  "seo_tasks",
];

for (const tableName of writeTables) {
  const table = inv.find((t) => t.table_name === tableName);
  console.log(`\n================== ${tableName} ==================`);
  console.log("Grants:", table.grants.map((g) => `${g.grantee}:${g.privilege_type}`).join(", "));
  console.log("Policies:");
  for (const p of table.policies) {
    console.log(`  - [${p.cmd}] ${p.policy_name} (roles: ${JSON.stringify(p.roles)})`);
    if (p.qual) console.log(`      USING: ${p.qual}`);
    if (p.with_check) console.log(`      WITH CHECK: ${p.with_check}`);
  }
}
