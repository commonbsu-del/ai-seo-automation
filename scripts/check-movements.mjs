import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const clientId = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";

async function run() {
  let allRows = [];
  let page = 0;
  const pageSize = 1000;
  while (true) {
    const { data } = await sb.from("rankings")
      .select("id, keyword_id, position, previous_position, checked_on, checked_at, created_at")
      .eq("client_id", clientId)
      .range(page * pageSize, (page + 1) * pageSize - 1);
    allRows = allRows.concat(data);
    if (data.length < pageSize) break;
    page++;
  }

  // Sort chronological
  allRows.sort((a, b) => new Date(a.checked_at || a.checked_on).getTime() - new Date(b.checked_at || b.checked_on).getTime());

  // Group by keyword_id
  const byKw = new Map();
  for (const r of allRows) {
    if (!byKw.has(r.keyword_id)) byKw.set(r.keyword_id, []);
    byKw.get(r.keyword_id).push(r);
  }

  let improved = 0, declined = 0, stable = 0;
  for (const [kwId, snaps] of byKw.entries()) {
    if (snaps.length >= 2) {
      const latest = snaps[snaps.length - 1];
      const prev = snaps[snaps.length - 2];
      if (latest.position !== null && prev.position !== null) {
        if (latest.position < prev.position) improved++;
        else if (latest.position > prev.position) declined++;
        else stable++;
      }
    }
  }

  console.log("Movement across consecutive snapshots:", { improved, declined, stable });
}

run();
