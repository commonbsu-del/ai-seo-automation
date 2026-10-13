import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const clientId = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";

async function run() {
  // Check seo_rankings
  const { count: seoRankCount } = await sb.from("seo_rankings").select("*", { count: "exact", head: true }).eq("client_id", clientId);
  console.log("Rows in seo_rankings:", seoRankCount);

  // Check distinct checked_on dates in rankings
  // The latest checked_on is '2026-10-09'
  const { data: latestDateRows } = await sb.from("rankings")
    .select("id, keyword_id, position, previous_position, device, source, checked_on, checked_at")
    .eq("client_id", clientId)
    .eq("checked_on", "2026-10-09");

  console.log("Rows on latest checked_on (2026-10-09):", latestDateRows?.length);
  const kwOnLatest = new Set(latestDateRows?.map(r => r.keyword_id));
  console.log("Unique keywords on 2026-10-09:", kwOnLatest.size);

  // Check positions on 2026-10-09:
  let top3 = 0, p4_10 = 0, p11_20 = 0, p21_50 = 0, p51_100 = 0, gt100 = 0, nullPos = 0;
  for (const r of latestDateRows || []) {
    const p = r.position;
    if (p === null || p === undefined) nullPos++;
    else if (p >= 1 && p <= 3) top3++;
    else if (p >= 4 && p <= 10) p4_10++;
    else if (p >= 11 && p <= 20) p11_20++;
    else if (p >= 21 && p <= 50) p21_50++;
    else if (p >= 51 && p <= 100) p51_100++;
    else if (p > 100) gt100++;
  }
  console.log("2026-10-09 Breakdown:", {
    total: latestDateRows?.length,
    top3,
    p4_10,
    p11_20,
    p21_50,
    p51_100,
    gt100,
    nullPos,
    sum: top3 + p4_10 + p11_20 + p21_50 + p51_100 + gt100 + nullPos
  });

  // What if we take the latest snapshot per distinct (keyword_id, device)? Or per keyword_id?
  // Let's analyze all 4909 rows to see how latest snapshot per (keyword_id, device) or per keyword_id behaves
}

run();
