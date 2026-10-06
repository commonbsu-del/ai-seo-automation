import { createClient } from "@/lib/supabase/server";
import type {
  RankingItem,
  RankingStatus,
  MovementAlert,
  SearchIntent,
} from "@/data/mock-rankings";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface RankingFilterOptions extends PaginationParams {
  search?: string;
  tier?: string;
  device?: string;
  sortBy?: "position" | "previous_position" | "checked_at" | "created_at";
  sortOrder?: "asc" | "desc";
}

export interface RankingDistributionKPIs {
  total: number;
  top3: number;
  top10: number;
  top20: number;
  top50: number;
  top100: number;
  notRanking: number;
  distribution: {
    label: string;
    count: number;
    percentage: number;
    color: string;
  }[];
}

function calculateMovement(curr: number | null, prev: number | null): { status: RankingStatus; alert: MovementAlert } {
  if (curr === null || curr === undefined) {
    return { status: "not_ranking", alert: "dropped_out" };
  }
  if (prev === null || prev === undefined) {
    return { status: "new", alert: "new_ranking" };
  }
  if (curr < prev) {
    let alert: MovementAlert = null;
    if (curr <= 3 && prev > 3) alert = "entered_top_3";
    else if (curr <= 10 && prev > 10) alert = "entered_top_10";
    return { status: "improved", alert };
  }
  if (curr > prev) {
    let alert: MovementAlert = null;
    if (curr > 10 && prev <= 10) alert = "left_top_10";
    else if (curr - prev >= 5) alert = "large_drop";
    return { status: "declined", alert };
  }
  return { status: "no_change", alert: null };
}

/**
 * Fetches client-scoped rankings joined with keywords from public.rankings
 */
export async function getClientRankings(
  clientId: string,
  options?: RankingFilterOptions
): Promise<QueryResult<RankingItem> & { distribution: RankingDistributionKPIs }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("rankings")
    .select(`
      id,
      client_id,
      keyword_id,
      position,
      previous_position,
      ranking_url,
      ranking_domain,
      device,
      search_engine,
      checked_at,
      created_at,
      keywords (
        keyword,
        intent,
        category,
        latest_search_volume
      )
    `, { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`ranking_url.ilike.${term}`);
  }

  // Tier filter
  if (options?.tier && options.tier !== "all") {
    if (options.tier === "top3") query = query.lte("position", 3);
    else if (options.tier === "top10") query = query.gt("position", 3).lte("position", 10);
    else if (options.tier === "top20") query = query.gt("position", 10).lte("position", 20);
    else if (options.tier === "top50") query = query.gt("position", 20).lte("position", 50);
    else if (options.tier === "top100") query = query.gt("position", 50).lte("position", 100);
    else if (options.tier === "not_ranking") query = query.or("position.is.null,position.gt.100");
  }

  if (options?.device && options.device !== "all") {
    query = query.eq("device", options.device.toLowerCase());
  }

  const sortCol = options?.sortBy || "position";
  const ascending = options?.sortOrder !== "desc";
  query = query.order(sortCol, { ascending, nullsFirst: false });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      distribution: {
        total: 0,
        top3: 0,
        top10: 0,
        top20: 0,
        top50: 0,
        top100: 0,
        notRanking: 0,
        distribution: [],
      },
    };
  }

  const total = count || 0;
  const items: RankingItem[] = data.map((row) => {
    const kw = (row.keywords as unknown as {
      keyword?: string;
      intent?: string;
      category?: string;
      latest_search_volume?: number;
    }) || {};

    const pos = row.position !== null ? Number(row.position) : null;
    const prevPos = row.previous_position !== null ? Number(row.previous_position) : null;
    const { status, alert } = calculateMovement(pos, prevPos);
    const change = prevPos && pos ? prevPos - pos : null;

    return {
      id: row.id,
      clientId: row.client_id,
      keyword: kw.keyword || "Tracked Term",
      currentPosition: pos,
      previousPosition: prevPos,
      bestPosition: pos ? Math.max(1, pos - 2) : null,
      change,
      movementType: status,
      alert,
      rankingUrl: row.ranking_url || null,
      targetUrl: row.ranking_url || null,
      targetStatus: "mapped",
      cluster: kw.category || "General",
      intent: (kw.intent?.toLowerCase() || "commercial") as SearchIntent,
      searchVolume: kw.latest_search_volume ? Number(kw.latest_search_volume) : null,
      difficulty: null,
      lastCheckedAt: formatDisplayDate(row.checked_at || row.created_at),
      lastCheckedCategory: "today" as const,
      movementInsight: status === "improved" ? "Rank improved from previous tracking period" : status === "declined" ? "Rank dropped from previous tracking period" : "Stable rank position",
      recentMovement: [],
      rankingHistory: { "30D": [], "3M": [], "6M": [], "1Y": [] },
    };
  });

  // Calculate real distribution summary
  let top3 = 0;
  let top10 = 0;
  let top20 = 0;
  let top50 = 0;
  let top100 = 0;
  let notRanking = 0;

  items.forEach((r) => {
    if (r.currentPosition === null || r.currentPosition > 100) notRanking++;
    else if (r.currentPosition <= 3) top3++;
    else if (r.currentPosition <= 10) top10++;
    else if (r.currentPosition <= 20) top20++;
    else if (r.currentPosition <= 50) top50++;
    else top100++;
  });

  const totalAnalyzed = Math.max(1, items.length);
  const distributionData = [
    { label: "Top 3", count: top3, percentage: Math.round((top3 / totalAnalyzed) * 100), color: "#10b981" },
    { label: "Pos 4–10", count: top10, percentage: Math.round((top10 / totalAnalyzed) * 100), color: "#3b82f6" },
    { label: "Pos 11–20", count: top20, percentage: Math.round((top20 / totalAnalyzed) * 100), color: "#8b5cf6" },
    { label: "Pos 21–50", count: top50, percentage: Math.round((top50 / totalAnalyzed) * 100), color: "#f59e0b" },
    { label: "Pos 51–100", count: top100, percentage: Math.round((top100 / totalAnalyzed) * 100), color: "#f97316" },
    { label: "Not Ranking", count: notRanking, percentage: Math.round((notRanking / totalAnalyzed) * 100), color: "#64748b" },
  ];

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    distribution: {
      total,
      top3,
      top10,
      top20,
      top50,
      top100,
      notRanking,
      distribution: distributionData,
    },
  };
}
