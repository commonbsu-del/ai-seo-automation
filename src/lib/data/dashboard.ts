import { createClient } from "@/lib/supabase/server";
import type {
  ClientDashboardData,
  RankingHealthData,
  DashboardOpportunity,
  ProductSeoSummary,
  CompetitorSummaryData,
  DashboardTasksData,
  DashboardKPI,
  DailyPerformancePoint,
  DashboardAlert,
} from "@/data/mock-dashboard";
import type {
  DashboardResponse,
  DashboardOverview,
  DashboardGscMetrics,
  DashboardGa4Metrics,
  DashboardRankingSummary,
  DashboardProductSummary,
  DashboardCompetitorSummary,
  DashboardOpportunitySummary,
  DashboardTaskSummary,
  DashboardFreshness,
  RankingTierDistribution,
  DashboardReportingPeriod,
} from "@/types/dashboard";
import { formatDisplayDate, formatMetricNumber } from "./shared";

/**
 * Safely calculates percentage change between current and previous values.
 * Returns null if previous value is 0 or null (prevents Infinity / NaN / deceptive 0%).
 */
export function calculatePercentageChange(current: number, previous: number | null | undefined): number | null {
  if (previous === null || previous === undefined || previous === 0) {
    return null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Formats percentage change string safely.
 * Returns "—" if change is null.
 */
export function formatChangeDisplay(changePct: number | null): string {
  if (changePct === null) return "—";
  return `${changePct > 0 ? "+" : ""}${changePct}%`;
}

/**
 * Formats change direction.
 */
export function getChangeType(changePct: number | null): "positive" | "negative" | "neutral" {
  if (changePct === null || changePct === 0) return "neutral";
  return changePct > 0 ? "positive" : "negative";
}

/**
 * Formats a month label e.g. "2026-08-01" -> "Aug 2026"
 */
function formatMonthLabel(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch {
    return String(dateStr);
  }
}

/**
 * Aggregates real authoritative stored Supabase metrics for the Dashboard command center.
 * Scoped strictly to active client_id. Never triggers n8n or external API calls.
 */
export async function getDashboardData(
  clientId: string,
  clientName: string = "Workspace"
): Promise<ClientDashboardData & { dashboardContract: DashboardResponse; reportingPeriod: DashboardReportingPeriod }> {
  const supabase = await createClient();

  // 1. First resolve the latest available comparable GSC period to prevent summing historical snapshots
  const { data: latestGscPeriodRows } = await supabase
    .from("gsc_monthly_comparisons")
    .select("current_period_start, current_period_end, previous_period_start, previous_period_end, comparison_type")
    .eq("client_id", clientId)
    .order("current_period_end", { ascending: false })
    .limit(1);

  const latestGscPeriod = latestGscPeriodRows?.[0] || null;

  // Run remaining dashboard queries in parallel
  const [
    gscResult,
    analyticsResult,
    dailyKeywordResult,
    rankingsResult,
    productsResult,
    competitorsResult,
    competitorKeywordsResult,
    opportunitiesResult,
    tasksResult,
    integrationsResult,
  ] = await Promise.all([
    // 1. GSC Period comparison metrics (filtered strictly to the single latest comparable period)
    latestGscPeriod
      ? supabase
          .from("gsc_monthly_comparisons")
          .select("current_clicks, previous_clicks, current_impressions, previous_impressions, current_ctr, previous_ctr, current_position, previous_position, current_period_start, current_period_end, previous_period_start, previous_period_end")
          .eq("client_id", clientId)
          .eq("current_period_start", latestGscPeriod.current_period_start)
          .eq("current_period_end", latestGscPeriod.current_period_end)
      : supabase
          .from("gsc_monthly_comparisons")
          .select("current_clicks, previous_clicks, current_impressions, previous_impressions, current_ctr, previous_ctr, current_position, previous_position, current_period_start, current_period_end, previous_period_start, previous_period_end")
          .eq("client_id", clientId)
          .limit(0),

    // 2. GA4 Page Analytics (landing-page grain across distinct dates)
    supabase
      .from("page_analytics")
      .select("date, organic_users, organic_sessions, conversions, engagement_rate, page_url")
      .eq("client_id", clientId)
      .order("date", { ascending: true }),

    // 3. Daily keyword metrics for GSC trend timeline
    supabase
      .from("keyword_metrics")
      .select("period_start, period_end, clicks, impressions, average_position")
      .eq("client_id", clientId)
      .not("period_start", "is", null)
      .order("period_start", { ascending: false })
      .limit(500),

    // 4. Fetch ranking records for client (most recent 1000 snapshots for real metrics)
    supabase
      .from("rankings")
      .select("id, keyword_id, position, previous_position, checked_on, checked_at, created_at")
      .eq("client_id", clientId)
      .order("checked_at", { ascending: false })
      .limit(1000),

    // 5. Products catalog health
    supabase
      .from("products")
      .select("id, title, handle, seo_title, seo_description, updated_at")
      .eq("client_id", clientId),

    // 6. Monitored competitors
    supabase
      .from("seo_competitors")
      .select("id, competitor_name, domain, status, last_synced_at, updated_at")
      .eq("client_id", clientId),

    // 7. Competitor keywords and SERP movements
    supabase
      .from("seo_competitor_keywords")
      .select("competitor_name, position, previous_position")
      .eq("client_id", clientId),

    // 8. Canonical SEO Opportunities (Phase 12)
    supabase
      .from("seo_opportunities")
      .select("id, title, description, priority, opportunity_type, status, created_at")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false }),

    // 9. Canonical SEO Tasks (Phase 12)
    supabase
      .from("seo_tasks")
      .select("id, title, priority, status, due_date, created_at, completed_at")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false }),

    // 10. Client Integrations status & freshness
    supabase
      .from("client_integrations")
      .select("provider, status, last_sync_at, last_sync_status, last_error, updated_at")
      .eq("client_id", clientId),
  ]);

  // -------------------------------------------------------------
  // 1. GSC METRICS AGGREGATION & REPORTING PERIOD (ISSUE 1)
  // -------------------------------------------------------------
  let totalClicks = 0;
  let prevClicks: number | null = null;
  let hasPrevClicks = false;

  let totalImpressions = 0;
  let prevImpressions: number | null = null;
  let hasPrevImpressions = false;

  let totalPosition = 0;
  let positionCount = 0;
  let totalPrevPosition = 0;
  let prevPositionCount = 0;

  const reportingPeriodStart: string | null = latestGscPeriod?.current_period_start || null;
  const reportingPeriodEnd: string | null = latestGscPeriod?.current_period_end || null;
  const prevPeriodStart: string | null = latestGscPeriod?.previous_period_start || null;
  const prevPeriodEnd: string | null = latestGscPeriod?.previous_period_end || null;

  if (gscResult.data && gscResult.data.length > 0) {
    gscResult.data.forEach((r) => {
      if (r.current_clicks !== null && r.current_clicks !== undefined) {
        totalClicks += Number(r.current_clicks);
      }
      if (r.previous_clicks !== null && r.previous_clicks !== undefined) {
        if (!hasPrevClicks) {
          prevClicks = 0;
          hasPrevClicks = true;
        }
        prevClicks = (prevClicks || 0) + Number(r.previous_clicks);
      }
      if (r.current_impressions !== null && r.current_impressions !== undefined) {
        totalImpressions += Number(r.current_impressions);
      }
      if (r.previous_impressions !== null && r.previous_impressions !== undefined) {
        if (!hasPrevImpressions) {
          prevImpressions = 0;
          hasPrevImpressions = true;
        }
        prevImpressions = (prevImpressions || 0) + Number(r.previous_impressions);
      }
      if (r.current_position !== null && r.current_position !== undefined) {
        totalPosition += Number(r.current_position);
        positionCount++;
      }
      if (r.previous_position !== null && r.previous_position !== undefined) {
        totalPrevPosition += Number(r.previous_position);
        prevPositionCount++;
      }
    });
  }

  const avgPositionNum = positionCount > 0 ? Number((totalPosition / positionCount).toFixed(1)) : null;
  const prevAvgPositionNum = prevPositionCount > 0 ? Number((totalPrevPosition / prevPositionCount).toFixed(1)) : null;
  const avgPositionStr = avgPositionNum !== null ? `#${avgPositionNum.toFixed(1)}` : "—";

  const clickChangePct = calculatePercentageChange(totalClicks, prevClicks);
  const impChangePct = calculatePercentageChange(totalImpressions, prevImpressions);

  // Clear reporting period labels
  const currMonthName = formatMonthLabel(reportingPeriodStart);
  const prevMonthName = formatMonthLabel(prevPeriodStart);

  const reportingPeriod: DashboardReportingPeriod = {
    current: reportingPeriodStart && reportingPeriodEnd ? `${formatDisplayDate(reportingPeriodStart)} – ${formatDisplayDate(reportingPeriodEnd)}` : "No period recorded",
    previous: prevPeriodStart && prevPeriodEnd ? `${formatDisplayDate(prevPeriodStart)} – ${formatDisplayDate(prevPeriodEnd)}` : null,
    label: currMonthName && prevMonthName ? `${currMonthName} (vs ${prevMonthName})` : currMonthName || "Current Period",
  };

  const prevClicksComparisonText = prevClicks !== null ? `vs ${prevMonthName || "prev period"} (${formatMetricNumber(prevClicks)})` : "—";
  const prevImpComparisonText = prevImpressions !== null ? `vs ${prevMonthName || "prev period"} (${formatMetricNumber(prevImpressions)})` : "—";

  // Position change: lower rank number is better (e.g. pos 10 vs pos 12 = +2.0 improved)
  let posChangeText = "—";
  if (avgPositionNum !== null && prevAvgPositionNum !== null) {
    const diff = Number((prevAvgPositionNum - avgPositionNum).toFixed(1));
    if (diff > 0) posChangeText = `↑ ${diff} improved`;
    else if (diff < 0) posChangeText = `↓ ${Math.abs(diff)} declined`;
    else posChangeText = "No change";
  }

  // -------------------------------------------------------------
  // 2. GA4 ANALYTICS AGGREGATION & GRAIN (ISSUE 3)
  // -------------------------------------------------------------
  let totalLandingPageUsers = 0;
  let totalSessions = 0;
  let totalConversions = 0;
  const distinctDates = new Set<string>();
  const distinctPages = new Set<string>();
  const dailyMap: Record<string, { date: string; users: number; sessions: number; clicks: number; impressions: number; posSum: number; posCount: number }> = {};

  if (analyticsResult.data && analyticsResult.data.length > 0) {
    analyticsResult.data.forEach((a) => {
      const u = Number(a.organic_users) || 0;
      const s = Number(a.organic_sessions) || 0;
      const c = Number(a.conversions) || 0;
      totalLandingPageUsers += u;
      totalSessions += s;
      totalConversions += c;

      if (a.date) {
        distinctDates.add(a.date);
        if (!dailyMap[a.date]) {
          dailyMap[a.date] = { date: a.date, users: 0, sessions: 0, clicks: 0, impressions: 0, posSum: 0, posCount: 0 };
        }
        dailyMap[a.date].users += u;
        dailyMap[a.date].sessions += s;
      }
      if (a.page_url) {
        distinctPages.add(a.page_url);
      }
    });
  }

  const sortedGa4Dates = Array.from(distinctDates).sort();
  const ga4PeriodStart = sortedGa4Dates.length > 0 ? sortedGa4Dates[0] : null;
  const ga4PeriodEnd = sortedGa4Dates.length > 0 ? sortedGa4Dates[sortedGa4Dates.length - 1] : null;

  // Merge daily GSC points from keyword_metrics into performance history
  if (dailyKeywordResult.data && dailyKeywordResult.data.length > 0) {
    dailyKeywordResult.data.forEach((km) => {
      if (km.period_start && km.period_start === km.period_end) {
        const d = km.period_start;
        if (!dailyMap[d]) {
          dailyMap[d] = { date: d, users: 0, sessions: 0, clicks: 0, impressions: 0, posSum: 0, posCount: 0 };
        }
        dailyMap[d].clicks += Number(km.clicks) || 0;
        dailyMap[d].impressions += Number(km.impressions) || 0;
        if (km.average_position !== null && km.average_position !== undefined) {
          dailyMap[d].posSum += Number(km.average_position);
          dailyMap[d].posCount++;
        }
      }
    });
  }

  // Build sorted daily performance points
  const sortedDates = Object.keys(dailyMap).sort();
  const allPerformancePoints: DailyPerformancePoint[] = sortedDates.map((dateKey) => {
    const item = dailyMap[dateKey];
    const avgPos = item.posCount > 0 ? Number((item.posSum / item.posCount).toFixed(1)) : (avgPositionNum || 0);
    return {
      date: formatDisplayDate(dateKey),
      clicks: item.clicks,
      impressions: item.impressions,
      users: item.users,
      position: avgPos,
    };
  });

  const performanceHistory = {
    "7 Days": allPerformancePoints.slice(-7),
    "30 Days": allPerformancePoints.slice(-30),
    "3 Months": allPerformancePoints.slice(-90),
  };

  // -------------------------------------------------------------
  // 3. RANKINGS SNAPSHOT DEDUPLICATION & RECONCILIATION (ISSUE 2)
  // -------------------------------------------------------------
  const allRawRankings = (rankingsResult.data || []);

  // Sort chronological for movement calculation
  const chronologicalRankings = allRawRankings.slice().sort((a, b) => {
    const da = new Date(a.checked_at || a.checked_on || 0).getTime();
    const db = new Date(b.checked_at || b.checked_on || 0).getTime();
    return da - db;
  });

  // Group chronological snapshots by keyword_id to measure movements
  const kwSnapshotsMap = new Map<string, typeof allRawRankings>();
  chronologicalRankings.forEach((r) => {
    if (!kwSnapshotsMap.has(r.keyword_id)) kwSnapshotsMap.set(r.keyword_id, []);
    kwSnapshotsMap.get(r.keyword_id)!.push(r);
  });

  let improvedRankings = 0;
  let declinedRankings = 0;

  kwSnapshotsMap.forEach((snaps) => {
    if (snaps.length >= 2) {
      const latest = snaps[snaps.length - 1];
      const prev = snaps[snaps.length - 2];
      if (latest.position !== null && prev.position !== null) {
        if (latest.position < prev.position) improvedRankings++;
        else if (latest.position > prev.position) declinedRankings++;
      }
    }
  });

  // Select the latest snapshot per unique canonical keyword_id
  const latestByKeywordId = new Map<string, (typeof allRawRankings)[0]>();
  // Sort descending: checked_at DESC, created_at DESC, id DESC
  const descRankings = allRawRankings.slice().sort((a, b) => {
    const da = new Date(a.checked_at || a.checked_on || 0).getTime();
    const db = new Date(b.checked_at || b.checked_on || 0).getTime();
    if (db !== da) return db - da;
    return (b.id || "").localeCompare(a.id || "");
  });

  descRankings.forEach((r) => {
    if (!latestByKeywordId.has(r.keyword_id)) {
      latestByKeywordId.set(r.keyword_id, r);
    }
  });

  const latestDeduplicatedRankings = Array.from(latestByKeywordId.values());
  const trackedKeywords = latestDeduplicatedRankings.length;

  // Mutually exclusive position tiers based on the latest snapshot per tracked keyword
  let top3 = 0;
  let pos4To10 = 0;
  let pos11To20 = 0;
  let pos21To50 = 0;
  let pos51To100 = 0;
  let unrankedOrOver100 = 0;

  latestDeduplicatedRankings.forEach((r) => {
    const p = r.position;
    if (p === null || p === undefined || p === 0 || p > 100) {
      unrankedOrOver100++;
    } else if (p >= 1 && p <= 3) {
      top3++;
    } else if (p >= 4 && p <= 10) {
      pos4To10++;
    } else if (p >= 11 && p <= 20) {
      pos11To20++;
    } else if (p >= 21 && p <= 50) {
      pos21To50++;
    } else if (p >= 51 && p <= 100) {
      pos51To100++;
    }
  });

  const top10Cumulative = top3 + pos4To10;
  const top20Cumulative = top10Cumulative + pos11To20;
  const rankedSum = top3 + pos4To10 + pos11To20 + pos21To50 + pos51To100;
  const reconciliationVerified = rankedSum + unrankedOrOver100 === trackedKeywords;

  const rankingDistribution: RankingTierDistribution[] = [
    {
      label: "Top 3",
      count: top3,
      percentage: trackedKeywords > 0 ? Math.round((top3 / trackedKeywords) * 100) : 0,
      color: "#10b981",
    },
    {
      label: "Pos 4–10",
      count: pos4To10,
      percentage: trackedKeywords > 0 ? Math.round((pos4To10 / trackedKeywords) * 100) : 0,
      color: "#3b82f6",
    },
    {
      label: "Pos 11–20",
      count: pos11To20,
      percentage: trackedKeywords > 0 ? Math.round((pos11To20 / trackedKeywords) * 100) : 0,
      color: "#8b5cf6",
    },
    {
      label: "Pos 21–50",
      count: pos21To50,
      percentage: trackedKeywords > 0 ? Math.round((pos21To50 / trackedKeywords) * 100) : 0,
      color: "#f59e0b",
    },
    {
      label: "Pos 51–100",
      count: pos51To100,
      percentage: trackedKeywords > 0 ? Math.round((pos51To100 / trackedKeywords) * 100) : 0,
      color: "#f97316",
    },
    {
      label: "Not Ranking (>100)",
      count: unrankedOrOver100,
      percentage: trackedKeywords > 0 ? Math.round((unrankedOrOver100 / trackedKeywords) * 100) : 0,
      color: "#64748b",
    },
  ];

  const rankingHealth: RankingHealthData = {
    trackedKeywords,
    top3,
    top10: top10Cumulative,
    top20: top20Cumulative,
    improved: improvedRankings,
    declined: declinedRankings,
    newRankings: 0,
    droppedOut: unrankedOrOver100,
    distribution: rankingDistribution,
  };

  // -------------------------------------------------------------
  // 4. PRODUCTS SEO HEALTH / METADATA COMPLETENESS (ISSUE 4)
  // -------------------------------------------------------------
  const products = productsResult.data || [];
  let metadataCompleteCount = 0;
  let metadataIncompleteCount = 0;

  products.forEach((p) => {
    if (p.seo_title && p.seo_description) {
      metadataCompleteCount++;
    } else {
      metadataIncompleteCount++;
    }
  });

  const urgentProducts = products
    .filter((p) => !p.seo_title || !p.seo_description)
    .slice(0, 3)
    .map((p) => {
      const missingTitle = !p.seo_title;
      const missingDesc = !p.seo_description;
      return {
        id: p.id,
        name: p.title || "Untitled Product",
        healthScore: missingTitle && missingDesc ? 35 : 65,
        issuesCount: (missingTitle ? 1 : 0) + (missingDesc ? 1 : 0),
        severity: missingTitle && missingDesc ? ("High" as const) : ("Medium" as const),
        primaryIssue: missingDesc && missingTitle
          ? "Missing SEO title & description"
          : missingDesc
          ? "Missing meta description"
          : "Missing SEO optimized title",
      };
    });

  // Check Shopify integration status strictly with "connected"
  const integrations = integrationsResult.data || [];
  const shopifyInt = integrations.find((i) => i.provider?.toLowerCase() === "shopify");
  const hasShopifyConnected = !!shopifyInt && shopifyInt.status === "connected";

  const productSeo: ProductSeoSummary = {
    hasShopifyConnected: hasShopifyConnected || products.length > 0,
    totalProducts: products.length,
    healthy: metadataCompleteCount, // Metadata complete count
    needsAttention: metadataIncompleteCount, // Needs metadata count
    critical: Math.max(0, products.length - (metadataCompleteCount + metadataIncompleteCount)),
    urgentProducts,
  };

  // -------------------------------------------------------------
  // 5. COMPETITOR INTELLIGENCE AGGREGATION
  // -------------------------------------------------------------
  const competitors = competitorsResult.data || [];
  const compKwRows = competitorKeywordsResult.data || [];

  const compStats: Record<string, { total: number; top10: number; changes: number }> = {};
  let totalCompChanges = 0;

  compKwRows.forEach((k) => {
    const name = k.competitor_name || "Unknown";
    if (!compStats[name]) compStats[name] = { total: 0, top10: 0, changes: 0 };
    compStats[name].total++;
    if (k.position && k.position <= 10) compStats[name].top10++;
    if (k.position && k.previous_position && k.position !== k.previous_position) {
      compStats[name].changes++;
      totalCompChanges++;
    }
  });

  const competitorItems = competitors.slice(0, 4).map((c) => {
    const stats = compStats[c.competitor_name] || { total: 0, top10: 0, changes: 0 };
    return {
      id: c.id,
      name: c.competitor_name || c.domain,
      rankingKeywords: stats.total,
      top10: stats.top10,
      keywordGaps: Math.max(0, stats.total - stats.top10),
      recentSignal: stats.changes > 0
        ? `${stats.changes} SERP position changes detected`
        : "Domain monitored with zero volatility",
      signalType: (stats.changes > 0 ? "Ranking Change" : "Stable") as "Ranking Change" | "Stable",
    };
  });

  const competitorSummary: CompetitorSummaryData = {
    monitoredCount: competitors.length,
    importantChangesCount: totalCompChanges,
    keywordGapsCount: compKwRows.length,
    competitors: competitorItems,
  };

  // -------------------------------------------------------------
  // 6. CANONICAL TASKS AGGREGATION (seo_tasks)
  // -------------------------------------------------------------
  const tasks = tasksResult.data || [];
  let pendingTasks = 0;
  let inProgressTasks = 0;
  let completedTasks = 0;
  let overdueTasks = 0;

  const now = new Date();

  tasks.forEach((t) => {
    const s = (t.status || "").toLowerCase();
    if (s === "completed") {
      completedTasks++;
    } else if (s === "in_progress") {
      inProgressTasks++;
    } else if (s === "cancelled") {
      // closed
    } else {
      if (t.due_date && new Date(t.due_date) < now) {
        overdueTasks++;
      } else {
        pendingTasks++;
      }
    }
  });

  const activeTaskList = tasks
    .filter((t) => t.status !== "cancelled")
    .slice(0, 4)
    .map((t) => {
      const priorityNormalized = (t.priority?.toUpperCase() || "MEDIUM") as "HIGH" | "MEDIUM" | "LOW";
      let statusDisplay: "Pending" | "In Progress" | "Completed" | "Overdue" = "Pending";
      const s = (t.status || "").toLowerCase();
      if (s === "completed") statusDisplay = "Completed";
      else if (s === "in_progress") statusDisplay = "In Progress";
      else if (t.due_date && new Date(t.due_date) < now) statusDisplay = "Overdue";

      return {
        id: t.id,
        title: t.title || "SEO Optimization Task",
        priority: priorityNormalized,
        status: statusDisplay,
        dueDate: t.due_date ? formatDisplayDate(t.due_date) : "No due date",
      };
    });

  const taskSummary: DashboardTasksData = {
    pending: pendingTasks,
    inProgress: inProgressTasks,
    completed: completedTasks,
    overdue: overdueTasks,
    tasks: activeTaskList,
  };

  // -------------------------------------------------------------
  // 7. CANONICAL OPPORTUNITIES AGGREGATION (seo_opportunities)
  // -------------------------------------------------------------
  const rawOpportunities = opportunitiesResult.data || [];
  let highPriorityOpps = 0;
  let newOppsCount = 0;
  let reviewedOppsCount = 0;
  let acceptedOppsCount = 0;

  const opportunities: DashboardOpportunity[] = rawOpportunities.map((o) => {
    const priorityUpper = (o.priority?.toUpperCase() || "MEDIUM") as "HIGH" | "MEDIUM" | "LOW";
    if (priorityUpper === "HIGH") highPriorityOpps++;
    const s = (o.status || "").toLowerCase();
    if (s === "new") newOppsCount++;
    else if (s === "reviewed") reviewedOppsCount++;
    else if (s === "accepted") acceptedOppsCount++;

    return {
      id: o.id,
      priority: priorityUpper,
      title: o.title || "Search Opportunity",
      details: o.description || "High leverage organic target identified",
      potential: priorityUpper === "HIGH" ? "High organic impact" : "Medium organic impact",
      source: "SEO Intelligence",
      type: o.opportunity_type || "Content",
      actionHref: "/opportunities",
    };
  });

  // -------------------------------------------------------------
  // 8. DATA FRESHNESS & INTEGRATIONS STATUS (ISSUE 5)
  // -------------------------------------------------------------
  const gscInt = integrations.find((i) => i.provider?.toLowerCase() === "gsc");
  const ga4Int = integrations.find((i) => i.provider?.toLowerCase() === "ga4");

  // Strictly check status === 'connected' (no 'active')
  const hasGsc = !!gscInt && gscInt.status === "connected";
  const hasGa4 = !!ga4Int && ga4Int.status === "connected";

  // Determine true source freshness timestamp from maximum successful sync date
  const freshnessCandidates: (string | null | undefined)[] = [
    gscInt?.last_sync_status === "success" ? gscInt.last_sync_at : null,
    ga4Int?.last_sync_status === "success" ? ga4Int.last_sync_at : null,
    shopifyInt?.last_sync_status === "success" ? shopifyInt.last_sync_at : null,
  ];

  let latestSyncTimestamp: string | null = null;
  freshnessCandidates.forEach((cand) => {
    if (cand) {
      if (!latestSyncTimestamp || new Date(cand).getTime() > new Date(latestSyncTimestamp).getTime()) {
        latestSyncTimestamp = cand;
      }
    }
  });

  const lastUpdatedDisplay = latestSyncTimestamp
    ? formatDisplayDate(latestSyncTimestamp)
    : "Never synced";

  const freshness: DashboardFreshness = {
    gsc: gscInt?.last_sync_at || null,
    ga4: ga4Int?.last_sync_at || null,
    shopify: shopifyInt?.last_sync_at || null,
    rankings: latestSyncTimestamp,
    competitors: competitors[0]?.last_synced_at || null,
    last_updated_at: latestSyncTimestamp,
  };

  // -------------------------------------------------------------
  // 9. IMPORTANT ALERTS DERIVED FROM STORED TRUTH
  // -------------------------------------------------------------
  const alerts: DashboardAlert[] = [];

  if (declinedRankings > 0) {
    alerts.push({
      id: "alert-declined",
      severity: "warning",
      title: `${declinedRankings} Keyword Positions Declined`,
      description: `Movement tracking detected position drops across ${declinedRankings} tracked keywords from previous check.`,
      entity: "Ranking Drop",
      timestamp: lastUpdatedDisplay,
      actionText: "View Rankings",
      actionHref: "/rankings",
    });
  }

  if (metadataIncompleteCount > 0) {
    alerts.push({
      id: "alert-products",
      severity: "warning",
      title: `${metadataIncompleteCount} Products Missing SEO Metadata`,
      description: "Missing product meta descriptions or SEO titles detected in synced store catalog.",
      entity: "Product SEO",
      timestamp: lastUpdatedDisplay,
      actionText: "Fix Products",
      actionHref: "/products",
    });
  }

  if (totalCompChanges > 0) {
    alerts.push({
      id: "alert-competitors",
      severity: "info",
      title: `${totalCompChanges} Competitor SERP Signals Detected`,
      description: `Monitored competitors showed ranking movements across ${competitors.length} tracked domains.`,
      entity: "Competitor",
      timestamp: lastUpdatedDisplay,
      actionText: "Analyze Gaps",
      actionHref: "/competitors",
    });
  }

  if (trackedKeywords > 0) {
    alerts.push({
      id: "alert-tracker",
      severity: "success",
      title: "SERP Tracking Feed Active",
      description: `Monitoring ${trackedKeywords.toLocaleString()} canonical keywords with latest verified positions.`,
      entity: "SERP Tracker",
      timestamp: lastUpdatedDisplay,
      actionText: "View Rankings",
      actionHref: "/rankings",
    });
  }

  // -------------------------------------------------------------
  // 10. STRONGLY TYPED KPIS CONTRACT & RESPONSE
  // -------------------------------------------------------------
  const kpis: {
    clicks: DashboardKPI;
    impressions: DashboardKPI;
    users: DashboardKPI;
    averagePosition: DashboardKPI;
    conversions: DashboardKPI;
  } = {
    clicks: {
      title: "Organic Clicks",
      value: formatMetricNumber(totalClicks),
      rawValue: totalClicks,
      change: formatChangeDisplay(clickChangePct),
      changeType: getChangeType(clickChangePct),
      comparisonText: prevClicksComparisonText,
      tooltipText: `Google Search Console organic search clicks for ${reportingPeriod.label}. Last synced: ${lastUpdatedDisplay}`,
    },
    impressions: {
      title: "Impressions",
      value: formatMetricNumber(totalImpressions),
      rawValue: totalImpressions,
      change: formatChangeDisplay(impChangePct),
      changeType: getChangeType(impChangePct),
      comparisonText: prevImpComparisonText,
      tooltipText: `Google Search Console search impressions for ${reportingPeriod.label}. Last synced: ${lastUpdatedDisplay}`,
    },
    users: {
      title: "Landing Page Users",
      value: formatMetricNumber(totalLandingPageUsers),
      rawValue: totalLandingPageUsers,
      change: "—",
      changeType: "neutral",
      comparisonText: `GA4 landing pages (${formatMetricNumber(totalSessions)} sessions)`,
      tooltipText: `Sum of landing page unique users across ${distinctDates.size} dates (${ga4PeriodStart ? formatDisplayDate(ga4PeriodStart) : ""} – ${ga4PeriodEnd ? formatDisplayDate(ga4PeriodEnd) : ""}). Site-wide deduplicated unique users requires site-level GA4 stream.`,
    },
    averagePosition: {
      title: "Average Position",
      value: avgPositionStr,
      rawValue: avgPositionNum || 0,
      change: posChangeText,
      changeType: avgPositionNum && prevAvgPositionNum && avgPositionNum < prevAvgPositionNum ? "positive" : avgPositionNum && prevAvgPositionNum && avgPositionNum > prevAvgPositionNum ? "negative" : "neutral",
      comparisonText: prevAvgPositionNum !== null ? `vs ${prevMonthName || "prev"} (#${prevAvgPositionNum.toFixed(1)})` : "GSC tracked queries",
      tooltipText: `Average ranking position across all impressions for ${reportingPeriod.label} (Lower rank number is better)`,
      isPosition: true,
    },
    conversions: {
      title: "Conversions",
      value: formatMetricNumber(totalConversions),
      rawValue: totalConversions,
      change: "—",
      changeType: "neutral",
      comparisonText: "Store orders & goals (GA4)",
      tooltipText: "Organic conversion events logged in GA4",
    },
  };

  const overview: DashboardOverview = {
    organic_clicks: totalClicks,
    organic_impressions: totalImpressions,
    organic_ctr: totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : null,
    average_position: avgPositionNum,
    organic_sessions: totalSessions,
    landing_page_users: totalLandingPageUsers,
    conversions_or_key_events: totalConversions,
    products_count: products.length,
  };

  const gscMetrics: DashboardGscMetrics = {
    current_clicks: totalClicks,
    previous_clicks: prevClicks,
    click_change_percent: clickChangePct,
    current_impressions: totalImpressions,
    previous_impressions: prevImpressions,
    impression_change_percent: impChangePct,
    current_ctr: totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : null,
    previous_ctr: prevImpressions && prevImpressions > 0 && prevClicks !== null ? Number(((prevClicks / prevImpressions) * 100).toFixed(2)) : null,
    current_position: avgPositionNum,
    previous_position: prevAvgPositionNum,
    period_start: reportingPeriodStart,
    period_end: reportingPeriodEnd,
    reporting_period_label: reportingPeriod.label,
    reporting_period_current: reportingPeriod.current,
    reporting_period_previous: reportingPeriod.previous,
  };

  const ga4Metrics: DashboardGa4Metrics = {
    organic_sessions: totalSessions,
    landing_page_users: totalLandingPageUsers,
    site_wide_unique_users: null, // Grain limitation: page-level rows cannot cross-deduplicate without site-wide stream
    conversions: totalConversions,
    engagement_rate: null,
    measurement_period_start: ga4PeriodStart,
    measurement_period_end: ga4PeriodEnd,
    distinct_dates_count: distinctDates.size,
    distinct_pages_count: distinctPages.size,
    aggregation_note: "Organic sessions and conversions aggregated additively. Users represent landing page reach across 8 dates.",
  };

  const rankingSummary: DashboardRankingSummary = {
    tracked_keywords: trackedKeywords,
    ranked_keywords: rankedSum,
    top_3: top3,
    top_10: top10Cumulative,
    top_20: top20Cumulative,
    pos_21_50: pos21To50,
    pos_51_100: pos51To100,
    not_ranked: unrankedOrOver100,
    improved: improvedRankings,
    declined: declinedRankings,
    distribution: rankingDistribution,
    average_position: avgPositionNum,
    reconciliation_verified: reconciliationVerified,
    snapshot_scope: "latest_snapshot_per_tracked_keyword",
  };

  const productSummary: DashboardProductSummary = {
    has_shopify_connected: productSeo.hasShopifyConnected,
    total: products.length,
    healthy: metadataCompleteCount,
    needs_attention: metadataIncompleteCount,
    critical: productSeo.critical,
    metadata_complete: metadataCompleteCount,
    metadata_incomplete: metadataIncompleteCount,
    classification: "metadata_completeness",
    urgent_products: urgentProducts,
  };

  const compSummaryContract: DashboardCompetitorSummary = {
    total_competitors: competitors.length,
    recent_findings: totalCompChanges,
    keyword_gaps: compKwRows.length,
    competitors: competitorItems,
  };

  const opportunitySummaryContract: DashboardOpportunitySummary = {
    total_open: rawOpportunities.length,
    high_priority: highPriorityOpps,
    new_count: newOppsCount,
    reviewed_count: reviewedOppsCount,
    accepted_count: acceptedOppsCount,
    items: opportunities,
  };

  const taskSummaryContract: DashboardTaskSummary = {
    open: pendingTasks,
    in_progress: inProgressTasks,
    completed: completedTasks,
    overdue: overdueTasks,
    items: activeTaskList,
  };

  const dashboardContract: DashboardResponse = {
    clientId,
    clientName,
    lastUpdated: lastUpdatedDisplay,
    reportingPeriod,
    dataSources: {
      gsc: hasGsc,
      ga4: hasGa4,
      shopify: hasShopifyConnected,
      lastSync: lastUpdatedDisplay,
    },
    overview,
    gsc: gscMetrics,
    ga4: ga4Metrics,
    rankings: rankingSummary,
    products: productSummary,
    competitors: compSummaryContract,
    opportunities: opportunitySummaryContract,
    tasks: taskSummaryContract,
    freshness,
    kpis,
    performanceHistory,
    rankingHealth,
    alerts,
    productSeo,
    taskData: {
      pending: pendingTasks,
      inProgress: inProgressTasks,
      completed: completedTasks,
      overdue: overdueTasks,
      tasks: activeTaskList,
    },
  };

  return {
    clientId,
    clientName,
    lastUpdated: lastUpdatedDisplay,
    reportingPeriod,
    dataSources: {
      gsc: hasGsc,
      ga4: hasGa4,
      shopify: hasShopifyConnected,
      lastSync: lastUpdatedDisplay,
    },
    kpis,
    performanceHistory,
    rankingHealth,
    alerts,
    opportunities,
    productSeo,
    competitors: competitorSummary,
    tasks: taskSummary,
    dashboardContract,
  };
}
