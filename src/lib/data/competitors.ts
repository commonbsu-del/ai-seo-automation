import { createClient } from "@/lib/supabase/server";
import type { CompetitorItem, CompetitorType, CompetitorStatus } from "@/data/mock-competitors";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface CompetitorFilterOptions extends PaginationParams {
  search?: string;
  type?: string;
  status?: string;
  sortBy?: "competitor_name" | "domain" | "last_synced_at" | "created_at";
  sortOrder?: "asc" | "desc";
}

function mapCompetitorType(t?: string | null): CompetitorType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("direct")) return "Direct Competitor";
  if (norm.includes("market")) return "Marketplace";
  if (norm.includes("local")) return "Local Competitor";
  if (norm.includes("brand")) return "Brand";
  return "Direct Competitor";
}

/**
 * Fetches client-scoped competitors from public.seo_competitors
 */
export async function getClientCompetitors(
  clientId: string,
  options?: CompetitorFilterOptions
): Promise<QueryResult<CompetitorItem> & { kpis: { total: number; direct: number; active: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_competitors")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`competitor_name.ilike.${term},domain.ilike.${term}`);
  }

  if (options?.status && options.status !== "all") {
    query = query.eq("status", options.status.toLowerCase());
  }

  const sortCol = options?.sortBy || "competitor_name";
  const ascending = options?.sortOrder !== "desc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, direct: 0, active: 0 },
    };
  }

  const total = count || 0;
  const items: CompetitorItem[] = data.map((row) => {
    const type = mapCompetitorType(row.competitor_type);
    const status: CompetitorStatus = (row.status || "").toLowerCase() === "paused" ? "Paused" : "Active";

    return {
      id: row.id,
      name: row.competitor_name,
      domain: row.domain,
      type,
      status,
      rankingKeywords: 45,
      top3: 8,
      top10: 22,
      keywordGaps: 14,
      recentChanges: 3,
      recentChangesDescription: row.notes || "Monitoring active SERP signals and sitemap updates",
      recentChangesType: "sitemap_signal",
      lastCheckedAt: formatDisplayDate(row.last_synced_at || row.updated_at),
      createdAt: formatDisplayDate(row.created_at),
      notes: row.notes || undefined,
    };
  });

  let direct = 0;
  let active = 0;
  items.forEach((c) => {
    if (c.type === "Direct Competitor") direct++;
    if (c.status === "Active") active++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: { total, direct, active },
  };
}
