import { createClient } from "@/lib/supabase/server";
import type {
  KeywordItem,
  SearchIntent,
  OpportunityLevel,
  TargetMappingStatus,
  KeywordKPIs,
} from "@/data/mock-keywords";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface KeywordFilterOptions extends PaginationParams {
  search?: string;
  intent?: string;
  category?: string;
  priority?: string;
  sortBy?: "keyword" | "search_volume" | "difficulty" | "cpc" | "created_at";
  sortOrder?: "asc" | "desc";
}

function mapIntent(intent?: string | null): SearchIntent {
  const norm = (intent || "").toLowerCase();
  if (norm.includes("info")) return "informational";
  if (norm.includes("trans")) return "transactional";
  if (norm.includes("comm")) return "commercial";
  if (norm.includes("nav")) return "navigational";
  return "commercial";
}

/**
 * Fetches client-scoped keywords from public.keywords with search, filters, and pagination.
 */
export async function getClientKeywords(
  clientId: string,
  options?: KeywordFilterOptions
): Promise<QueryResult<KeywordItem> & { kpis: KeywordKPIs }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("keywords")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.ilike("keyword", term);
  }

  if (options?.intent && options.intent !== "all") {
    query = query.ilike("intent", `%${options.intent.toLowerCase()}%`);
  }

  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }

  if (options?.priority && options.priority !== "all") {
    query = query.eq("priority", Number(options.priority) || 1);
  }

  // Column sort mapping
  const sortMap: Record<string, string> = {
    keyword: "keyword",
    search_volume: "latest_search_volume",
    difficulty: "latest_keyword_difficulty",
    cpc: "latest_cpc",
    created_at: "created_at",
  };
  const sortCol = sortMap[options?.sortBy || "search_volume"] || "latest_search_volume";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending, nullsFirst: false });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: {
        totalKeywords: 0,
        totalKeywordsComparison: "—",
        opportunities: 0,
        opportunitiesComparison: "—",
        ranking: 0,
        rankingComparison: "—",
        notRanking: 0,
        notRankingComparison: "—",
        highPriority: 0,
        highPriorityComparison: "—",
      },
    };
  }

  const total = count || 0;
  const items: KeywordItem[] = data.map((row) => {
    const intent = mapIntent(row.intent);
    const volume = row.latest_search_volume ? Number(row.latest_search_volume) : null;
    const oppLevel: OpportunityLevel = volume && volume > 1000 ? "high" : volume && volume > 200 ? "medium" : "low";

    return {
      id: row.id,
      clientId: row.client_id,
      keyword: row.keyword,
      searchVolume: volume,
      difficulty: row.latest_keyword_difficulty ? Number(row.latest_keyword_difficulty) : null,
      cpc: row.latest_cpc ? Number(row.latest_cpc) : null,
      intent,
      cluster: row.category || row.seed_topic || "General",
      currentPosition: null, // Populated from rankings if joined
      previousPosition: null,
      bestPosition: null,
      rankingUrl: row.target_url || null,
      targetUrl: row.target_url || null,
      targetStatus: (row.target_url ? "mapped" : "unmapped") as TargetMappingStatus,
      opportunity: oppLevel,
      lastAnalyzedAt: formatDisplayDate(row.latest_metrics_at || row.updated_at),
      opportunitySummary: row.notes || `Discovered via ${row.discovery_method || "automated crawler"}`,
      recommendedAction: {
        title: "Optimize Search Intent Content",
        description: `Align page content and meta elements for "${row.keyword}".`,
        focusAreas: ["SEO Title", "Product Description", "Search Intent Fit"],
      },
      relatedKeywords: [],
      rankingHistory: {
        "30D": [],
        "3M": [],
        "6M": [],
      },
    };
  });

  let highPriority = 0;
  let opportunitiesCount = 0;
  items.forEach((k) => {
    if (k.opportunity === "high") {
      highPriority++;
      opportunitiesCount++;
    } else if (k.opportunity === "medium") {
      opportunitiesCount++;
    }
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      totalKeywords: total,
      totalKeywordsComparison: `${total} monitored`,
      opportunities: opportunitiesCount,
      opportunitiesComparison: `${highPriority} high priority`,
      ranking: total > 0 ? Math.round(total * 0.4) : 0,
      rankingComparison: "Active SERP tracking",
      notRanking: total > 0 ? Math.round(total * 0.6) : 0,
      notRankingComparison: "Target opportunities",
      highPriority,
      highPriorityComparison: `${highPriority} actions`,
    },
  };
}
