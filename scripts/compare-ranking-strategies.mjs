import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const clientId = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";

async function run() {
  // Fetch all 4909 rows
  let allRows = [];
  let page = 0;
  const pageSize = 1000;
  while (true) {
    const { data } = await sb.from("rankings")
      .select("id, keyword_id, position, previous_position, device, source, checked_on, checked_at, created_at")
      .eq("client_id", clientId)
      .range(page * pageSize, (page + 1) * pageSize - 1);
    allRows = allRows.concat(data);
    if (data.length < pageSize) break;
    page++;
  }

  // Strategy 1: Latest checked_on date (2026-10-09)
  const latestDate = "2026-10-09";
  const rowsOnLatestDate = allRows.filter(r => r.checked_on === latestDate);
  console.log("=== Strategy 1: Exactly on latest checked_on date (2026-10-09) ===");
  console.log("Total rows:", rowsOnLatestDate.length);

  // Strategy 2: Latest snapshot per canonical tracked keyword (deduplicated by keyword_id)
  // Sort by checked_at DESC, then created_at DESC
  const sorted = allRows.slice().sort((a, b) => {
    const da = new Date(a.checked_at || a.checked_on || 0).getTime();
    const db = new Date(b.checked_at || b.checked_on || 0).getTime();
    return db - da;
  });

  const latestByKwId = new Map();
  for (const r of sorted) {
    if (!latestByKwId.has(r.keyword_id)) {
      latestByKwId.set(r.keyword_id, r);
    }
  }
  console.log("\n=== Strategy 2: Latest snapshot per unique keyword_id ===");
  console.log("Unique tracked keywords:", latestByKwId.size);

  // Strategy 3: Latest snapshot per canonical tracking entity (keyword_id, device)
  const latestByKwAndDevice = new Map();
  for (const r of sorted) {
    const key = `${r.keyword_id}|${r.device || 'all'}`;
    if (!latestByKwAndDevice.has(key)) {
      latestByKwAndDevice.set(key, r);
    }
  }
  console.log("\n=== Strategy 3: Latest snapshot per (keyword_id, device) ===");
  console.log("Unique tracked entities (keyword + device):", latestByKwAndDevice.size);

  function getBands(items) {
    let top3 = 0, p4_10 = 0, p11_20 = 0, p21_50 = 0, p51_100 = 0, unranked = 0;
    let improved = 0, declined = 0;
    for (const r of items) {
      const p = r.position;
      if (p === null || p === undefined || p > 100 || p === 0) {
        unranked++;
      } else if (p >= 1 && p <= 3) top3++;
      else if (p >= 4 && p <= 10) p4_10++;
      else if (p >= 11 && p <= 20) p11_20++;
      else if (p >= 21 && p <= 50) p21_50++;
      else if (p >= 51 && p <= 100) p51_100++;

      if (r.position !== null && r.previous_position !== null) {
        if (r.position < r.previous_position) improved++;
        else if (r.position > r.previous_position) declined++;
      }
    }
    const ranked = top3 + p4_10 + p11_20 + p21_50 + p51_100;
    return {
      total: items.length,
      top3,
      p4_10,
      p11_20,
      p21_50,
      p51_100,
      ranked,
      unranked,
      sum: ranked + unranked,
      reconciled: ranked + unranked === items.length,
      improved,
      declined
    };
  }

  console.log("Strategy 1 bands:", getBands(rowsOnLatestDate));
  console.log("Strategy 2 bands:", getBands(Array.from(latestByKwId.values())));
  console.log("Strategy 3 bands:", getBands(Array.from(latestByKwAndDevice.values())));
}

run();
