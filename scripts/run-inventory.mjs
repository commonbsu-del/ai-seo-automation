import { execSync } from "node:child_process";
import fs from "node:fs";

let attempts = 0;
while (attempts < 4) {
  attempts++;
  try {
    console.log(`Querying linked database (attempt ${attempts})...`);
    const out = execSync("npx supabase db query --linked -f supabase/verify/phase18_table_inventory.sql", {
      encoding: "utf-8",
      maxBuffer: 50 * 1024 * 1024,
    });
    const startIdx = out.indexOf('{\n  "boundary":');
    const jsonStr = startIdx !== -1 ? out.slice(startIdx) : out;
    const parsed = JSON.parse(jsonStr);
    fs.writeFileSync("supabase/verify/inventory_parsed.json", JSON.stringify(parsed.rows, null, 2), "utf-8");
    console.log(`Success! Extracted ${parsed.rows.length} tables.`);
    break;
  } catch (err) {
    console.warn(`Attempt ${attempts} failed: ${err.message}`);
    if (attempts >= 4) throw err;
    execSync("node -e \"setTimeout(()=>{}, 2000)\"");
  }
}
