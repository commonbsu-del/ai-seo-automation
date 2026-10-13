import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const clientId = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";

async function run() {
  console.log("=== ISSUE 1: GSC REPORTING PERIODS ===");
  const { data: gscRows } = await sb.from("gsc_monthly_comparisons")
    .select("id, comparison_type, current_period_start, current_period_end, previous_period_start, previous_period_end, current_clicks, previous_clicks, current_impressions, previous_impressions, current_position, previous_position, created_at")
    .eq("client_id", clientId);

  const periodMap = {};
  for (const r of gscRows || []) {
    const key = `${r.comparison_type} | ${r.current_period_start} to ${r.current_period_end} vs ${r.previous_period_start} to ${r.previous_period_end}`;
    if (!periodMap[key]) {
      periodMap[key] = {
        count: 0,
        currClicks: 0,
        prevClicks: 0,
        currImp: 0,
        prevImp: 0,
        posSum: 0,
        posCount: 0,
        prevPosSum: 0,
        prevPosCount: 0,
        createdAtMin: r.created_at,
        createdAtMax: r.created_at,
      };
    }
    periodMap[key].count++;
    periodMap[key].currClicks += Number(r.current_clicks) || 0;
    periodMap[key].prevClicks += Number(r.previous_clicks) || 0;
    periodMap[key].currImp += Number(r.current_impressions) || 0;
    periodMap[key].prevImp += Number(r.previous_impressions) || 0;
    if (r.current_position !== null) {
      periodMap[key].posSum += Number(r.current_position);
      periodMap[key].posCount++;
    }
    if (r.previous_position !== null) {
      periodMap[key].prevPosSum += Number(r.previous_position);
      periodMap[key].prevPosCount++;
    }
    if (r.created_at < periodMap[key].createdAtMin) periodMap[key].createdAtMin = r.created_at;
    if (r.created_at > periodMap[key].createdAtMax) periodMap[key].createdAtMax = r.created_at;
  }
  console.log("GSC Periods Breakdown:", JSON.stringify(periodMap, null, 2));

  // Check what other GSC tables or views exist
  const { data: gscOtherTables } = await sb.from("keyword_metrics")
    .select("period_start, period_end, search_engine, clicks, impressions")
    .eq("client_id", clientId)
    .limit(10);
  console.log("Keyword metrics sample periods:", gscOtherTables?.map(k => `${k.period_start} to ${k.period_end}`));

  console.log("\n=== ISSUE 2: RANKING COUNTS & SNAPSHOTS ===");
  // Check total rankings rows
  const { count: totalRankings } = await sb.from("rankings").select("*", { count: "exact", head: true }).eq("client_id", clientId);
  console.log("Total rows in rankings:", totalRankings);

  // Check distinct checked_on / checked_at in rankings
  const { data: rankingDates } = await sb.from("rankings").select("checked_on, checked_at, source, device, country_code, search_engine").eq("client_id", clientId).limit(50);
  console.log("Sample ranking metadata:", rankingDates?.slice(0, 5));

  // Distinct checked_on dates
  const { data: allRankingDates } = await sb.from("rankings").select("checked_on, checked_at, source").eq("client_id", clientId);
  const dateCounts = {};
  const sourceCounts = {};
  for (const r of allRankingDates || []) {
    dateCounts[r.checked_on] = (dateCounts[r.checked_on] || 0) + 1;
    sourceCounts[r.source] = (sourceCounts[r.source] || 0) + 1;
  }
  console.log("Rankings by checked_on:", dateCounts);
  console.log("Rankings by source:", sourceCounts);

  // Check distinct keyword_id vs id
  const { data: kwIds } = await sb.from("rankings").select("keyword_id, position").eq("client_id", clientId);
  const uniqueKwIds = new Set(kwIds?.map(k => k.keyword_id));
  console.log("Unique keyword_ids in rankings:", uniqueKwIds.size, "vs total rows:", kwIds?.length);

  // Check position distribution in kwIds
  let nullPos = 0, zeroPos = 0, gt100Pos = 0;
  for (const k of kwIds || []) {
    if (k.position === null) nullPos++;
    else if (k.position === 0) zeroPos++;
    else if (k.position > 100) gt100Pos++;
  }
  console.log("Position anomalies in rankings:", { nullPos, zeroPos, gt100Pos });

  console.log("\n=== ISSUE 3: GA4 PAGE_ANALYTICS GRAIN ===");
  const { data: ga4Rows } = await sb.from("page_analytics").select("*").eq("client_id", clientId).limit(10);
  console.log("GA4 sample row keys:", Object.keys(ga4Rows?.[0] || {}));
  console.log("GA4 sample row:", ga4Rows?.[0]);

  const { data: allGa4 } = await sb.from("page_analytics").select("date, page_url, organic_users, organic_sessions, conversions").eq("client_id", clientId);
  const dates = new Set();
  const pages = new Set();
  let totalUsersSum = 0;
  let totalSessionsSum = 0;
  let totalConversionsSum = 0;
  for (const r of allGa4 || []) {
    dates.add(r.date);
    pages.add(r.page_url);
    totalUsersSum += Number(r.organic_users) || 0;
    totalSessionsSum += Number(r.organic_sessions) || 0;
    totalConversionsSum += Number(r.conversions) || 0;
  }
  console.log("GA4 distinct dates:", dates.size, Array.from(dates).sort());
  console.log("GA4 distinct pages:", pages.size);
  console.log("GA4 sums:", { totalUsersSum, totalSessionsSum, totalConversionsSum, totalRows: allGa4?.length });

  // Check if there are other GA4 tables
  const { data: integGa4 } = await sb.from("client_integrations").select("*").eq("client_id", clientId).eq("provider", "ga4");
  console.log("GA4 integration row:", integGa4);

  console.log("\n=== ISSUE 4: PRODUCT SEO HEALTH & AUDITS ===");
  const { data: prodSample } = await sb.from("products").select("id, title, seo_title, seo_description, status, source").eq("client_id", clientId).limit(5);
  console.log("Products sample:", prodSample);

  // Check seo_findings related to products
  const { data: prodFindings } = await sb.from("seo_findings").select("id, entity_type, finding_type, severity, priority, status, product_id").eq("client_id", clientId);
  console.log("Total seo_findings:", prodFindings?.length);
  const byEntityType = {};
  for (const f of prodFindings || []) {
    byEntityType[f.entity_type] = (byEntityType[f.entity_type] || 0) + 1;
  }
  console.log("seo_findings by entity_type:", byEntityType);

  console.log("\n=== ISSUE 5: CLIENT INTEGRATIONS STATUS ===");
  const { data: allIntegrations } = await sb.from("client_integrations").select("provider, status, last_sync_status, last_sync_at, last_error").eq("client_id", clientId);
  console.log("Client integrations:", allIntegrations);
}

run();
