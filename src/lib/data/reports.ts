import { createClient } from "@/lib/supabase/server";
import type {
  ReportRecord,
  ReportType,
  ReportStatus,
  ReportDetailData,
  ReportRankingItem,
  ReportKeywordItem,
  ReportProductItem,
  ReportCompetitorItem,
  ReportTaskItem,
  ReportRecommendation,
} from "@/data/mock-reports";
import {
  normalizePagination,
  buildPaginationMeta,
  formatDisplayDate,
  type PaginationParams,
  type QueryResult,
} from "./shared";

export interface ReportFilterOptions extends PaginationParams {
  search?: string;
  type?: string;
  status?: string;
  period?: string;
  generatedBy?: string;
  sortBy?: "generated_at" | "created_at";
  sortOrder?: "asc" | "desc";
}

export function mapReportType(t?: string | null): ReportType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("week")) return "Weekly";
  if (norm.includes("month")) return "Monthly";
  return "Custom";
}

export function mapReportStatus(dataQuality?: Record<string, unknown> | null): ReportStatus {
  if (!dataQuality) return "Ready";
  const overall = String(dataQuality.overall_status || "").toLowerCase();
  if (overall === "partial" || overall === "unavailable") return "Partial";
  if (overall === "failed") return "Failed";
  return "Ready";
}

/**
 * Fetches client-scoped SEO reports from public.seo_reports.
 * Pure Supabase read: 0 n8n calls, 0 Gateway calls.
 */
export async function getClientReports(
  clientId: string,
  options?: ReportFilterOptions
): Promise<
  QueryResult<ReportRecord> & {
    kpis: {
      total: number;
      ready: number;
      partial: number;
      failed: number;
      monthly: number;
      weekly: number;
      custom: number;
    };
  }
> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_reports")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`report_type.ilike.${term},generated_by.ilike.${term}`);
  }

  if (options?.type && options.type !== "all") {
    query = query.eq("report_type", options.type.toLowerCase());
  }

  if (options?.period && options.period !== "all") {
    query = query.or(`period_start.ilike.%${options.period}%,period_end.ilike.%${options.period}%`);
  }

  if (options?.generatedBy && options.generatedBy !== "all") {
    query = query.eq("generated_by", options.generatedBy);
  }

  const sortCol = options?.sortBy || "generated_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, ready: 0, partial: 0, failed: 0, monthly: 0, weekly: 0, custom: 0 },
    };
  }

  const total = count || 0;
  const items: ReportRecord[] = data.map((row) => {
    const type = mapReportType(row.report_type);
    const status = mapReportStatus(row.data_quality as Record<string, unknown>);

    // Count populated sections
    const standardSections = [
      row.manager_summary ? "Executive Summary" : null,
      row.gsc_metrics ? "Organic Performance" : null,
      row.ranking_metrics ? "Rankings" : null,
      row.keyword_opportunities ? "Keywords" : null,
      row.product_seo_issues ? "Products" : null,
      row.competitor_changes ? "Competitors" : null,
      row.task_metrics ? "Work Completed" : null,
      row.data_quality ? "Data Quality" : null,
    ].filter(Boolean) as string[];

    return {
      id: row.id,
      clientId: row.client_id,
      title: `${type} SEO Audit Report`,
      type,
      periodStart: row.period_start || "",
      periodEnd: row.period_end || "",
      generatedAt: row.generated_at ? formatDisplayDate(row.generated_at) : formatDisplayDate(row.created_at),
      status,
      sectionCount: standardSections.length || 6,
      generatedBy: row.generated_by || "Auto — BrandSure Engine",
      sections: standardSections.length > 0 ? standardSections : ["Executive Summary", "Rankings", "Products", "Performance"],
      pdfUrl: null,
    };
  });

  // KPI Breakdown
  let ready = 0;
  let partial = 0;
  let failed = 0;
  let monthly = 0;
  let weekly = 0;
  let custom = 0;

  items.forEach((item) => {
    if (item.status === "Ready") ready++;
    if (item.status === "Partial") partial++;
    if (item.status === "Failed") failed++;
    if (item.type === "Monthly") monthly++;
    if (item.type === "Weekly") weekly++;
    if (item.type === "Custom") custom++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      ready,
      partial,
      failed,
      monthly,
      weekly,
      custom,
    },
  };
}

/**
 * Fetches a single client-scoped SEO report by ID from public.seo_reports.
 * Client isolated: prevents cross-client inspection.
 * Pure Supabase read: 0 n8n calls.
 */
export async function getReportDetail(
  clientId: string,
  reportId: string
): Promise<{
  ok: boolean;
  report?: ReportRecord;
  detail?: ReportDetailData;
  rawReport?: unknown;
  error?: string;
}> {
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("seo_reports")
    .select("*")
    .eq("client_id", clientId)
    .eq("id", reportId)
    .single();

  if (error || !row) {
    return { ok: false, error: "Report not found or client access denied." };
  }

  const type = mapReportType(row.report_type);
  const status = mapReportStatus(row.data_quality as Record<string, unknown>);

  const standardSections = [
    row.manager_summary ? "Executive Summary" : null,
    row.gsc_metrics ? "Organic Performance" : null,
    row.ranking_metrics ? "Rankings" : null,
    row.keyword_opportunities ? "Keywords" : null,
    row.product_seo_issues ? "Products" : null,
    row.competitor_changes ? "Competitors" : null,
    row.task_metrics ? "Work Completed" : null,
    row.data_quality ? "Data Quality" : null,
  ].filter(Boolean) as string[];

  const reportRecord: ReportRecord = {
    id: row.id,
    clientId: row.client_id,
    title: `${type} SEO Audit Report`,
    type,
    periodStart: row.period_start || "",
    periodEnd: row.period_end || "",
    generatedAt: row.generated_at ? formatDisplayDate(row.generated_at) : formatDisplayDate(row.created_at),
    status,
    sectionCount: standardSections.length || 6,
    generatedBy: row.generated_by || "Auto — BrandSure Engine",
    sections: standardSections.length > 0 ? standardSections : ["Executive Summary", "Rankings", "Products", "Performance"],
    pdfUrl: null,
  };

  // Safe mapping of manager_summary
  const managerSummaryObj = (row.manager_summary || {}) as { headline?: string; highlights?: string[] };
  const headline = managerSummaryObj.headline || "SEO performance summary for reporting period.";
  const highlights = Array.isArray(managerSummaryObj.highlights) ? managerSummaryObj.highlights : [];
  const executiveSummary = highlights.length > 0
    ? `${headline}\n\n• ${highlights.join("\n• ")}`
    : headline;

  // Safe mapping of GSC & GA4 KPIs
  const gsc = (row.gsc_metrics || {}) as {
    current?: { clicks?: number; impressions?: number; average_position?: number; conversions?: number };
    change?: { clicks_percent?: number; impressions_percent?: number; average_position?: number };
  };
  const ga4 = (row.ga4_metrics || {}) as {
    current?: { conversions?: number; users?: number };
  };

  const clicksVal = gsc.current?.clicks !== undefined ? gsc.current.clicks.toLocaleString() : "0";
  const clicksChange = gsc.change?.clicks_percent !== undefined
    ? `${gsc.change.clicks_percent > 0 ? "+" : ""}${gsc.change.clicks_percent.toFixed(1)}%`
    : "0.0%";

  const imprVal = gsc.current?.impressions !== undefined
    ? (gsc.current.impressions >= 1000 ? `${(gsc.current.impressions / 1000).toFixed(1)}K` : String(gsc.current.impressions))
    : "0";
  const imprChange = gsc.change?.impressions_percent !== undefined
    ? `${gsc.change.impressions_percent > 0 ? "+" : ""}${gsc.change.impressions_percent.toFixed(1)}%`
    : "0.0%";

  const posVal = gsc.current?.average_position !== undefined
    ? gsc.current.average_position.toFixed(1)
    : "0.0";
  const posChange = gsc.change?.average_position !== undefined
    ? `${gsc.change.average_position > 0 ? "+" : ""}${gsc.change.average_position.toFixed(1)}`
    : "0.0";

  const convVal = ga4.current?.conversions !== undefined ? String(ga4.current.conversions) : "0";

  // Safe mapping of Rankings
  const rankingsObj = (row.ranking_metrics || {}) as {
    top_3_count?: number;
    top_10_count?: number;
    all_current_top_3_count?: number;
    all_current_top_10_count?: number;
    current_snapshot_keyword_count?: number;
    matched_keyword_count?: number;
    winners?: Array<{ keyword: string; current_position: number; previous_position: number; position_gain: number }>;
    losers?: Array<{ keyword: string; current_position: number; previous_position: number; position_drop: number }>;
  };

  const top3 = rankingsObj.top_3_count ?? rankingsObj.all_current_top_3_count ?? 0;
  const top10 = rankingsObj.top_10_count ?? rankingsObj.all_current_top_10_count ?? 0;
  const tracked = rankingsObj.current_snapshot_keyword_count ?? rankingsObj.matched_keyword_count ?? 0;

  const rankingGains: ReportRankingItem[] = (rankingsObj.winners || []).map((w) => ({
    keyword: w.keyword,
    previous: w.previous_position,
    current: w.current_position,
    change: w.position_gain,
  }));

  const rankingLosses: ReportRankingItem[] = (rankingsObj.losers || []).map((l) => ({
    keyword: l.keyword,
    previous: l.previous_position,
    current: l.current_position,
    change: -l.position_drop,
  }));

  // Safe mapping of Keywords
  const kwOpp = (row.keyword_opportunities || {}) as { count?: number; items?: unknown[] };
  const kwItems: ReportKeywordItem[] = Array.isArray(kwOpp.items)
    ? kwOpp.items.slice(0, 10).map((kItem) => {
        const k = (kItem && typeof kItem === "object" ? kItem : {}) as Record<string, unknown>;
        return {
          keyword: String(k.keyword || "Keyword Opportunity"),
          volume: String(k.search_volume || "N/A"),
          difficulty: Number(k.difficulty || 40),
          position: String(k.current_position || "15+"),
          opportunity: (k.priority === "high" ? "High" : k.priority === "medium" ? "Medium" : "Low"),
        };
      })
    : [];

  // Safe mapping of Product SEO
  const prodIssues = (row.product_seo_issues || {}) as { count?: number; items?: unknown[] };
  const prodItems: ReportProductItem[] = Array.isArray(prodIssues.items)
    ? prodIssues.items.slice(0, 10).map((pItem) => {
        const p = (pItem && typeof pItem === "object" ? pItem : {}) as Record<string, unknown>;
        return {
          name: String(p.name || p.title || "Product"),
          health: Number(p.health_score || 85),
          issues: Number(p.issue_count || 1),
          mainIssue: String(p.main_issue || "Missing alt text / meta description"),
        };
      })
    : [];

  // Safe mapping of Competitors
  const compChanges = (row.competitor_changes || {}) as { count?: number; items?: unknown[] };
  const compItems: ReportCompetitorItem[] = Array.isArray(compChanges.items)
    ? compChanges.items.slice(0, 10).map((cItem) => {
        const c = (cItem && typeof cItem === "object" ? cItem : {}) as Record<string, unknown>;
        return {
          name: String(c.domain || c.name || "Competitor"),
          keywordGaps: Number(c.keyword_gaps || 0),
          rankingChanges: Number(c.ranking_changes || 0),
          signal: String(c.signal || "Active"),
        };
      })
    : [];

  // Safe mapping of Tasks
  const taskMetrics = (row.task_metrics || {}) as {
    completed?: Array<{ title?: string; task_type?: string; completed_at?: string }>;
    completed_count?: number;
    pending_count?: number;
  };
  const taskItems: ReportTaskItem[] = (taskMetrics.completed || []).slice(0, 10).map((t) => ({
    task: String(t.title || "SEO Optimization"),
    type: String(t.task_type || "Keyword"),
    completedDate: t.completed_at ? formatDisplayDate(t.completed_at) : "In Period",
  }));

  // Recommendations
  const recommendations: ReportRecommendation[] = highlights.map((h, i) => ({
    priority: i === 0 ? "High" : i === 1 ? "Medium" : "Low",
    title: h.split(";")[0] || `Recommendation #${i + 1}`,
    reason: "Identified by automated SEO analysis and data quality assessment.",
    detail: h,
  }));

  const detailData: ReportDetailData = {
    executiveSummary,
    kpis: {
      organicClicks: { value: clicksVal, change: clicksChange },
      impressions: { value: imprVal, change: imprChange },
      avgPosition: { value: posVal, change: posChange },
      conversions: { value: convVal, change: "N/A" },
    },
    performance: [],
    performanceSummary: headline,
    rankings: {
      tracked,
      top3,
      top10,
      improved: rankingGains.length,
      declined: rankingLosses.length,
      newRankings: 0,
      droppedOut: 0,
    },
    rankingGains,
    rankingLosses,
    keywords: {
      opportunities: kwOpp.count || kwItems.length,
      highPriority: 0,
      newOpportunities: 0,
    },
    keywordItems: kwItems,
    products: {
      total: prodIssues.count || prodItems.length,
      healthy: 0,
      needsAttention: prodIssues.count || prodItems.length,
      critical: 0,
    },
    productItems: prodItems,
    competitors: {
      monitored: compChanges.count || compItems.length,
      keywordGaps: 0,
      importantChanges: 0,
    },
    competitorItems: compItems,
    opportunities: [],
    tasks: {
      completed: taskMetrics.completed_count || taskItems.length,
    },
    taskItems,
    approvals: {
      approved: 0,
      rejected: 0,
      pending: 0,
    },
    recommendations,
  };

  return {
    ok: true,
    report: reportRecord,
    detail: detailData,
    rawReport: row,
  };
}
