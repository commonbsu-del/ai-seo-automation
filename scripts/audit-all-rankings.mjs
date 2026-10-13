import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const clientId = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";

async function run() {
  console.log("=== DETAILED RANKINGS AUDIT ===");

  // Fetch all 4909 rows with pagination
  let allRows = [];
  let page = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await sb.from("rankings")
      .select("id, keyword_id, position, previous_position, search_engine, device, country_code, source, checked_on, checked_at")
      .eq("client_id", clientId)
      .range(page * pageSize, (page + 1) * pageSize - 1);
    if (error) {
      console.error("Error fetching rankings:", error);
      break;
    }
    allRows = allRows.concat(data);
    if (data.length < pageSize) break;
    page++;
  }
  console.log("Total rankings rows fetched:", allRows.length);

  const dates = {};
  const sources = {};
  const devices = {};
  const countries = {};
  let nullPos = 0;
  let zeroPos = 0;
  let gt100Pos = 0;
  let in1_100 = 0;

  for (const r of allRows) {
    dates[r.checked_on] = (dates[r.checked_on] || 0) + 1;
    sources[r.source] = (sources[r.source] || 0) + 1;
    devices[r.device] = (devices[r.device] || 0) + 1;
    countries[r.country_code] = (countries[r.country_code] || 0) + 1;

    if (r.position === null || r.position === undefined) nullPos++;
    else if (r.position === 0) zeroPos++;
    else if (r.position > 100) gt100Pos++;
    else if (r.position >= 1 && r.position <= 100) in1_100++;
  }

  console.log("Distinct checked_on dates:", dates);
  console.log("Distinct sources:", sources);
  console.log("Distinct devices:", devices);
  console.log("Distinct country_code:", countries);
  console.log("Position counts across ALL 4909 rows:", {
    total: allRows.length,
    in1_100,
    nullPos,
    zeroPos,
    gt100Pos,
    sum: in1_100 + nullPos + zeroPos + gt100Pos
  });

  // Check unique keyword_id
  const kwMap = new Map();
  for (const r of allRows) {
    if (!kwMap.has(r.keyword_id)) kwMap.set(r.keyword_id, []);
    kwMap.get(r.keyword_id).push(r);
  }
  console.log("Distinct keyword_ids:", kwMap.size);

  // Check how many have multiple snapshots or multiple rows per keyword_id
  let singleRowKw = 0;
  let multiRowKw = 0;
  const multiRowBreakdown = {};
  for (const [kwId, rows] of kwMap.entries()) {
    if (rows.length === 1) singleRowKw++;
    else {
      multiRowKw++;
      const key = `${rows.length} rows`;
      multiRowBreakdown[key] = (multiRowBreakdown[key] || 0) + 1;
    }
  }
  console.log("Keywords with 1 row:", singleRowKw, "Keywords with multi rows:", multiRowKw, multiRowBreakdown);

  // Look at the canonical rankings implementation in src/lib/data/rankings.ts
  // Also check position bands across all rows:
  let top3 = 0, p4_10 = 0, p11_20 = 0, p21_50 = 0, p51_100 = 0;
  for (const r of allRows) {
    const p = r.position;
    if (p >= 1 && p <= 3) top3++;
    else if (p >= 4 && p <= 10) p4_10++;
    else if (p >= 11 && p <= 20) p11_20++;
    else if (p >= 21 && p <= 50) p21_50++;
    else if (p >= 51 && p <= 100) p51_100++;
  }
  console.log("All rows position bands:", {
    top3,
    p4_10,
    p11_20,
    p21_50,
    p51_100,
    sum: top3 + p4_10 + p11_20 + p21_50 + p51_100,
    diffFromTotal: allRows.length - (top3 + p4_10 + p11_20 + p21_50 + p51_100)
  });

  // What are the rows that are NOT in 1..100?
  const non1_100Rows = allRows.filter(r => !(r.position >= 1 && r.position <= 100));
  console.log("Rows not in 1..100 (count: " + non1_100Rows.length + "):", non1_100Rows);
}

run();
