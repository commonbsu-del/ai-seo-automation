import { createClient } from "@/lib/supabase/server";
import type {
  RankingItem,
  RankingStatus,
  MovementAlert,
  SearchIntent,
  DistributionBucket,
  RecentMovementItem,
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
  distribution: DistributionBucket[];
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

function formatShortDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return String(dateStr);
  }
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
    const term = options.search.trim();
    // Search both keyword text and ranking_url
    const { data: matchedKws } = await supabase
      .from("keywords")
      .select("id")
      .eq("client_id", clientId)
      .ilike("keyword", `%${term}%`)
      .limit(100);

    const kwIds = matchedKws?.map((k) => k.id) || [];
    if (kwIds.length > 0) {
      query = query.or(`ranking_url.ilike.%${term}%,keyword_id.in.(${kwIds.join(",")})`);
    } else {
      query = query.ilike("ranking_url", `%${term}%`);
    }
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

  // Batched query to fetch historical snapshots for all keywords in current page
  const keywordIds = Array.from(new Set(data.map((r) => r.keyword_id).filter(Boolean)));

  interface SeoSnapshotRecord {
    id: string;
    client_id: string;
    keyword_id: string | null;
    keyword: string;
    current_position: number | null;
    ranking_url: string | null;
    ranking_title: string | null;
    ranking_status: string;
    checked_at: string;
    created_at: string;
    location_code: number | null;
    language_code: string | null;
  }

  const seoHistoryMap = new Map<string, Array<SeoSnapshotRecord>>();
  const seoKeywordTextMap = new Map<string, Array<SeoSnapshotRecord>>();

  const gscHistoryMap = new Map<
    string,
    Array<{
      id: string;
      position: number | null;
      previous_position: number | null;
      ranking_url: string | null;
      checked_at: string;
      device: string | null;
    }>
  >();

  if (keywordIds.length > 0) {
    // 1. Fetch live SEO-11 snapshots (PRIMARY)
    const { data: seoData } = await supabase
      .from("seo_rankings")
      .select("id, client_id, keyword_id, keyword, location_code, language_code, current_position, ranking_url, ranking_title, ranking_status, checked_at, created_at, source")
      .eq("client_id", clientId)
      .in("keyword_id", keywordIds)
      .order("checked_at", { ascending: false });

    if (seoData) {
      for (const s of seoData) {
        if (s.keyword_id) {
          if (!seoHistoryMap.has(s.keyword_id)) seoHistoryMap.set(s.keyword_id, []);
          seoHistoryMap.get(s.keyword_id)!.push(s);
        }
        if (s.keyword) {
          const kwNorm = s.keyword.trim().toLowerCase();
          if (!seoKeywordTextMap.has(kwNorm)) seoKeywordTextMap.set(kwNorm, []);
          seoKeywordTextMap.get(kwNorm)!.push(s);
        }
      }
    }

    // 2. Fetch GSC snapshots (FALLBACK)
    const { data: histData } = await supabase
      .from("rankings")
      .select("id, keyword_id, position, previous_position, ranking_url, checked_at, device")
      .eq("client_id", clientId)
      .in("keyword_id", keywordIds)
      .order("checked_at", { ascending: false });

    if (histData) {
      for (const h of histData) {
        if (!gscHistoryMap.has(h.keyword_id)) gscHistoryMap.set(h.keyword_id, []);
        gscHistoryMap.get(h.keyword_id)!.push(h);
      }
    }
  }

  const items: RankingItem[] = data.map((row) => {
    const kw = (row.keywords as unknown as {
      keyword?: string;
      intent?: string;
      category?: string;
      latest_search_volume?: number;
    }) || {};

    const kwNorm = kw.keyword ? kw.keyword.trim().toLowerCase() : "";
    const liveSnaps = (row.keyword_id ? seoHistoryMap.get(row.keyword_id) : null) || (kwNorm ? seoKeywordTextMap.get(kwNorm) : null) || [];
    const hasLiveSnapshots = liveSnaps.length > 0;

    if (hasLiveSnapshots) {
      // PRIMARY: SEO-11 LIVE SNAPSHOTS
      const latestLive = liveSnaps[0];
      const prevLive = liveSnaps.length > 1 ? liveSnaps[1] : null;

      const isNotRanking = latestLive.ranking_status === "not_ranking" || latestLive.current_position === null;
      const pos = isNotRanking ? null : Number(latestLive.current_position);

      const prevPos =
        prevLive && prevLive.current_position !== null && prevLive.ranking_status !== "not_ranking"
          ? Number(prevLive.current_position)
          : null;

      // Status and Movement Alert
      let status: RankingStatus = "no_change";
      let alert: MovementAlert = null;
      if (isNotRanking) {
        status = "not_ranking";
        alert = prevPos !== null ? "dropped_out" : null;
      } else if (prevPos === null) {
        status = "new";
        alert = "new_ranking";
      } else {
        const move = calculateMovement(pos, prevPos);
        status = move.status;
        alert = move.alert;
      }

      // Change: previous_position - current_position (strictly within SEO-11 source)
      const change = pos !== null && prevPos !== null ? prevPos - pos : null;

      // Best Position: MIN(valid current_position) strictly within SEO-11 source
      const validLivePositions = liveSnaps
        .map((s) => (s.ranking_status !== "not_ranking" && s.current_position !== null ? Number(s.current_position) : null))
        .filter((p): p is number => p !== null && !isNaN(p) && p > 0);
      const bestPosition = validLivePositions.length > 0 ? Math.min(...validLivePositions) : pos;

      // Ranking URL: latest live URL, or null if not ranking
      const rankingUrl = isNotRanking ? null : (latestLive.ranking_url || null);

      // Chronological history strictly from SEO-11
      const chronologicalLive = liveSnaps.slice().reverse();
      const historyPoints = chronologicalLive.map((s) => ({
        date: formatShortDate(s.checked_at),
        position: s.ranking_status === "not_ranking" || s.current_position === null ? 0 : Number(s.current_position),
        rankingUrl: s.ranking_status === "not_ranking" ? null : (s.ranking_url || null),
      }));

      // Recent movement timeline from SEO-11
      const recentMovement = liveSnaps.slice(0, 5).map((s, idx) => {
        const pSnap = liveSnaps[idx + 1];
        const sPos = s.ranking_status !== "not_ranking" && s.current_position !== null ? Number(s.current_position) : null;
        const sPrev = pSnap && pSnap.ranking_status !== "not_ranking" && pSnap.current_position !== null ? Number(pSnap.current_position) : null;
        const sDelta = sPrev !== null && sPos !== null ? sPrev - sPos : 0;
        return {
          date: formatShortDate(s.checked_at),
          position: sPos,
          changeText:
            sPos === null
              ? "Not ranking"
              : sPrev === null
              ? "New ranking"
              : sDelta > 0
              ? `↑ ${sDelta} positions`
              : sDelta < 0
              ? `↓ ${Math.abs(sDelta)} positions`
              : "No change",
          type: (sPos === null ? "dropped" : sPrev === null ? "new" : sDelta > 0 ? "up" : sDelta < 0 ? "down" : "same") as RecentMovementItem["type"],
        };
      });

      return {
        id: row.id,
        clientId: row.client_id,
        keyword: kw.keyword || latestLive.keyword || "Tracked Term",
        currentPosition: pos,
        previousPosition: prevPos,
        bestPosition,
        change,
        movementType: status,
        alert,
        rankingUrl,
        targetUrl: rankingUrl,
        targetStatus: rankingUrl ? ("mapped" as const) : ("unmapped" as const),
        cluster: kw.category || "General",
        intent: (kw.intent?.toLowerCase() || "commercial") as SearchIntent,
        searchVolume: kw.latest_search_volume ? Number(kw.latest_search_volume) : null,
        difficulty: null,
        lastCheckedAt: formatDisplayDate(latestLive.checked_at || latestLive.created_at),
        lastCheckedCategory: "today" as const,
        movementInsight:
          isNotRanking
            ? prevPos !== null
              ? `This keyword dropped out of the tracked search results (previously observed at #${prevPos}).`
              : "Keyword not currently ranking in tracked search results."
            : status === "improved"
            ? `Rank improved ${Math.abs(change ?? 0)} positions from previous check (#${prevPos} → #${pos})`
            : status === "declined"
            ? `Rank dropped ${Math.abs(change ?? 0)} positions from previous check (#${prevPos} → #${pos})`
            : status === "new"
            ? `Newly ranking at #${pos}`
            : "Stable rank position",
        recentMovement,
        rankingHistory: {
          "30D": historyPoints.slice(-6),
          "3M": historyPoints.slice(-12),
          "6M": historyPoints.slice(-24),
          "1Y": historyPoints,
        },
        source: "seo11_live",
        historySource: "seo11_live",
      };
    }

    // FALLBACK: GSC RANKINGS
    const snaps = gscHistoryMap.get(row.keyword_id) || [];
    const pos = row.position !== null ? Number(row.position) : null;

    // Immediately preceding snapshot in chronological history
    const rowIdx = snaps.findIndex((s) => s.id === row.id);
    const prevSnap =
      rowIdx >= 0 && rowIdx < snaps.length - 1 ? snaps[rowIdx + 1] : snaps[1] || null;
    const prevPos =
      prevSnap?.position !== null && prevSnap?.position !== undefined
        ? Number(prevSnap.position)
        : row.previous_position !== null
        ? Number(row.previous_position)
        : null;

    const { status, alert } = calculateMovement(pos, prevPos);
    // Change: previous_position - current_position (e.g. prev 12, curr 7 -> +5)
    const change = prevPos !== null && pos !== null ? prevPos - pos : null;

    // Best Position: MIN(valid position values) across all historical snapshots for this keyword in GSC
    const validPositions = snaps
      .map((s) => (s.position !== null ? Number(s.position) : null))
      .filter((p): p is number => p !== null && !isNaN(p) && p > 0);
    const bestPosition = validPositions.length > 0 ? Math.min(...validPositions) : pos;

    // Chronological history for chart (oldest first)
    const chronologicalSnaps = snaps.slice().reverse();
    const historyPoints = chronologicalSnaps.map((s) => ({
      date: formatShortDate(s.checked_at),
      position: Number(s.position) || 0,
      rankingUrl: s.ranking_url || null,
    }));

    // Recent movement timeline
    const recentMovement = snaps.slice(0, 5).map((s, idx) => {
      const pSnap = snaps[idx + 1];
      const sPos = s.position !== null ? Number(s.position) : null;
      const sPrev =
        pSnap?.position !== null && pSnap?.position !== undefined ? Number(pSnap.position) : null;
      const sDelta = sPrev !== null && sPos !== null ? sPrev - sPos : 0;
      return {
        date: formatShortDate(s.checked_at),
        position: sPos,
        changeText:
          sDelta > 0
            ? `↑ ${sDelta} positions`
            : sDelta < 0
            ? `↓ ${Math.abs(sDelta)} positions`
            : "No change",
        type: (sDelta > 0 ? "up" : sDelta < 0 ? "down" : "same") as "up" | "down" | "same",
      };
    });

    return {
      id: row.id,
      clientId: row.client_id,
      keyword: kw.keyword || "Tracked Term",
      currentPosition: pos,
      previousPosition: prevPos,
      bestPosition,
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
      movementInsight:
        status === "improved"
          ? `Rank improved ${Math.abs(change ?? 0)} positions from previous check (#${prevPos} → #${pos})`
          : status === "declined"
          ? `Rank dropped ${Math.abs(change ?? 0)} positions from previous check (#${prevPos} → #${pos})`
          : "Stable rank position",
      recentMovement,
      rankingHistory: {
        "30D": historyPoints.slice(-6),
        "3M": historyPoints.slice(-12),
        "6M": historyPoints.slice(-24),
        "1Y": historyPoints,
      },
      source: "gsc_fallback",
      historySource: "gsc_fallback",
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

  const distributionData: DistributionBucket[] = [
    { id: "top-3", label: "Top 3", count: top3, rangeLabel: "Pos 1–3", colorClass: "text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-900", barColor: "#2563eb" },
    { id: "4-10", label: "4–10", count: top10, rangeLabel: "Pos 4–10", colorClass: "text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-900", barColor: "#4f46e5" },
    { id: "11-20", label: "11–20", count: top20, rangeLabel: "Pos 11–20", colorClass: "text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/60 dark:border-purple-900", barColor: "#7c3aed" },
    { id: "21-50", label: "21–50", count: top50, rangeLabel: "Pos 21–50", colorClass: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-900", barColor: "#d97706" },
    { id: "51-100", label: "51–100", count: top100, rangeLabel: "Pos 51–100", colorClass: "text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-300 dark:bg-orange-950/60 dark:border-orange-900", barColor: "#ea580c" },
    { id: "not-ranking", label: "Not Ranking", count: notRanking, rangeLabel: "> 100", colorClass: "text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700", barColor: "#64748b" },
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

/**
 * Loads complete chronological ranking history for a specific keyword from Supabase.
 * Checks authoritative SEO-11 live snapshots first. If none exist, falls back to GSC rankings.
 * Never mixes sources in a single series. Strictly reads Supabase. NEVER calls n8n.
 */
export async function getKeywordRankingHistory(clientId: string, keywordId: string) {
  const supabase = await createClient();

  // 1. Try public.seo_rankings first (PRIMARY: Authoritative live SEO-11 source)
  const { data: seoData } = await supabase
    .from("seo_rankings")
    .select(
      "id, client_id, keyword_id, keyword, location_code, language_code, current_position, ranking_url, ranking_title, ranking_status, checked_at, created_at, source"
    )
    .eq("client_id", clientId)
    .eq("keyword_id", keywordId)
    .order("checked_at", { ascending: true });

  if (seoData && seoData.length > 0) {
    const validPositions = seoData
      .map((d) => (d.current_position !== null && d.ranking_status !== "not_ranking" ? Number(d.current_position) : null))
      .filter((p): p is number => p !== null && !isNaN(p) && p > 0);

    const bestPosition = validPositions.length > 0 ? Math.min(...validPositions) : null;
    const latest = seoData[seoData.length - 1];
    const previous = seoData.length > 1 ? seoData[seoData.length - 2] : null;

    const currPos =
      latest && latest.current_position !== null && latest.ranking_status !== "not_ranking"
        ? Number(latest.current_position)
        : null;
    const prevPos =
      previous && previous.current_position !== null && previous.ranking_status !== "not_ranking"
        ? Number(previous.current_position)
        : null;
    const change = prevPos !== null && currPos !== null ? prevPos - currPos : null;

    return {
      source: "seo11_live" as const,
      data: seoData.map((d) => ({
        id: d.id,
        date: formatShortDate(d.checked_at),
        checkedAt: d.checked_at,
        position: d.current_position !== null && d.ranking_status !== "not_ranking" ? Number(d.current_position) : null,
        rankingUrl: d.ranking_status === "not_ranking" ? null : (d.ranking_url || null),
        device: "desktop",
        status: d.ranking_status,
      })),
      bestPosition,
      currentPosition: currPos,
      previousPosition: prevPos,
      change,
    };
  }

  // 2. Fall back to public.rankings (FALLBACK: GSC historical source)
  const { data, error } = await supabase
    .from("rankings")
    .select(
      "id, client_id, keyword_id, position, previous_position, ranking_url, checked_at, device, search_engine, source"
    )
    .eq("client_id", clientId)
    .eq("keyword_id", keywordId)
    .order("checked_at", { ascending: true });

  if (error || !data) {
    return {
      source: "gsc_fallback" as const,
      data: [],
      bestPosition: null,
      currentPosition: null,
      previousPosition: null,
      change: null,
    };
  }

  const validPositions = data
    .map((d) => (d.position !== null ? Number(d.position) : null))
    .filter((p): p is number => p !== null && !isNaN(p) && p > 0);

  const bestPosition = validPositions.length > 0 ? Math.min(...validPositions) : null;
  const latest = data[data.length - 1];
  const previous = data.length > 1 ? data[data.length - 2] : null;
  const currPos = latest && latest.position !== null ? Number(latest.position) : null;
  const prevPos = previous && previous.position !== null ? Number(previous.position) : null;
  const change = prevPos !== null && currPos !== null ? prevPos - currPos : null;

  return {
    source: "gsc_fallback" as const,
    data: data.map((d) => ({
      id: d.id,
      date: formatShortDate(d.checked_at),
      checkedAt: d.checked_at,
      position: d.position !== null ? Number(d.position) : null,
      rankingUrl: d.ranking_url,
      device: d.device,
      status: d.position !== null ? "ranking" : "not_ranking",
    })),
    bestPosition,
    currentPosition: currPos,
    previousPosition: prevPos,
    change,
  };
}
