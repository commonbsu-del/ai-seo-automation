import { createClient } from "@/lib/supabase/server";
import type { ReportRecord, ReportType, ReportStatus } from "@/data/mock-reports";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface ReportFilterOptions extends PaginationParams {
  search?: string;
  type?: string;
  sortBy?: "generated_at" | "created_at";
  sortOrder?: "asc" | "desc";
}

function mapReportType(t?: string | null): ReportType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("week")) return "Weekly";
  if (norm.includes("month")) return "Monthly";
  return "Custom";
}

/**
 * Fetches client-scoped SEO reports from public.seo_reports
 */
export async function getClientReports(
  clientId: string,
  options?: ReportFilterOptions
): Promise<QueryResult<ReportRecord> & { kpis: { total: number; ready: number; monthly: number; weekly: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_reports")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`title.ilike.${term},generated_by.ilike.${term}`);
  }

  if (options?.type && options.type !== "all") {
    query = query.eq("report_type", options.type.toLowerCase());
  }

  const sortCol = options?.sortBy || "generated_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, ready: 0, monthly: 0, weekly: 0 },
    };
  }

  const total = count || 0;
  const items: ReportRecord[] = data.map((row) => {
    const type = mapReportType(row.report_type);
    
    // Count populated sections
    const standardSections = [
      row.manager_summary ? "Executive Summary" : null,
      row.gsc_metrics ? "Organic Performance" : null,
      row.ranking_metrics ? "Rankings" : null,
      row.keyword_opportunities ? "Keywords & Opportunities" : null,
      row.product_seo_issues ? "Product SEO" : null,
      row.competitor_changes ? "Competitors" : null,
      row.task_metrics ? "Task Work Summary" : null,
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
      status: "Ready" as ReportStatus,
      sectionCount: standardSections.length || 6,
      generatedBy: row.generated_by || "Auto — BrandSure Engine",
      sections: standardSections.length > 0 ? standardSections : ["Executive Summary", "Rankings", "Products", "Performance"],
      pdfUrl: null,
    };
  });

  let monthly = 0;
  let weekly = 0;
  items.forEach((item) => {
    if (item.type === "Monthly") monthly++;
    if (item.type === "Weekly") weekly++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      ready: items.length,
      monthly,
      weekly,
    },
  };
}
