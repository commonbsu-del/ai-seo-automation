import { createClient } from "@/lib/supabase/server";
import type {
  CompetitorItem,
  CompetitorType,
  CompetitorStatus,
  CompetitorDetailData,
  CompetitorKeywordItem,
  KeywordGapItem,
  RankingChangeItem,
  WebsiteChangeItem,
  WebsiteChangeEvidenceType,
  WebsiteUrlType,
} from "@/data/mock-competitors";
import {
  normalizePagination,
  buildPaginationMeta,
  formatDisplayDate,
  normalizeDomain,
  type PaginationParams,
  type QueryResult,
} from "./shared";

export { normalizeDomain };

export interface CompetitorFilterOptions extends PaginationParams {
  search?: string;
  type?: string;
  status?: string;
  sortBy?: "name" | "domain" | "rankingKeywords" | "top3" | "top10" | "keywordGaps" | "last_synced_at" | "created_at";
  sortOrder?: "asc" | "desc";
}

export function mapCompetitorType(t?: string | null): CompetitorType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("direct")) return "Direct Competitor";
  if (norm.includes("market")) return "Marketplace";
  if (norm.includes("local")) return "Local Competitor";
  if (norm.includes("brand")) return "Brand";
  return "Direct Competitor";
}

function mapUrlType(t?: string | null): WebsiteUrlType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("product")) return "Product";
  if (norm.includes("collection") || norm.includes("category")) return "Collection";
  if (norm.includes("blog") || norm.includes("article")) return "Blog";
  if (norm.includes("page")) return "Page";
  return "Other";
}

/**
 * Deterministic website change evidence normalizer.
 * Preserves strict evidence classifications with zero cross-leakage:
 * 1. Explicit Confirmed New (or verified post-baseline addition) -> Confirmed New
 * 2. Explicit Confirmed Updated (explicit verified content-diff proof ONLY) -> Confirmed Updated
 * 3. Sitemap Modification Signal (sitemap lastmod change OR last_changed_at from sitemap comparison) -> Sitemap Modification Signal
 * 4. Baseline Inventory (initial observation without prior diff) -> Baseline Inventory
 * 5. Fallback -> Unknown Evidence
 *
 * NOTE: last_changed_at generated from sitemap lastmod comparison MUST NEVER be inferred as Confirmed Updated!
 */
export function normalizeWebsiteChangeEvidence(urlRow: {
  first_seen_at?: string | null;
  lastmod?: string | null;
  previous_lastmod?: string | null;
  last_changed_at?: string | null;
  metadata?: Record<string, unknown> | null;
}): {
  evidenceType: WebsiteChangeEvidenceType;
  changeDescription: string;
} {
  const metaObj = (urlRow.metadata && typeof urlRow.metadata === "object") ? urlRow.metadata : {};
  const rawMetaEvidence = String(
    metaObj.evidence_type || metaObj.classification || metaObj.change_type || ""
  ).toLowerCase().trim();

  // 1. Explicit Confirmed New:
  if (
    rawMetaEvidence === "confirmed_new" ||
    rawMetaEvidence === "new" ||
    metaObj.is_new === true ||
    metaObj.post_baseline === true
  ) {
    return {
      evidenceType: "confirmed_new",
      changeDescription: `New URL confirmed added after baseline monitoring setup on ${formatDisplayDate(urlRow.first_seen_at)}.`,
    };
  }

  // 2. Explicit Confirmed Updated:
  // ONLY if explicit verified content-diff evidence exists.
  // NEVER infer confirmed_updated from sitemap timestamps or last_changed_at alone!
  if (
    rawMetaEvidence === "confirmed_updated" ||
    rawMetaEvidence === "content_updated" ||
    metaObj.content_diff_confirmed === true
  ) {
    return {
      evidenceType: "confirmed_updated",
      changeDescription: `Verified page content update observed between ${urlRow.previous_lastmod || "baseline"} and ${urlRow.lastmod || "current"}.`,
    };
  }

  // 3. Sitemap Modification Signal:
  // When sitemap metadata indicates lastmod changed or last_changed_at was recorded due to sitemap comparison.
  // Does NOT prove actual content update or page creation.
  const hasLastmodDiff = Boolean(
    urlRow.previous_lastmod &&
    urlRow.lastmod &&
    urlRow.previous_lastmod !== urlRow.lastmod
  );
  const hasLastChangedAt = Boolean(urlRow.last_changed_at);

  if (
    rawMetaEvidence === "sitemap_signal" ||
    rawMetaEvidence === "sitemap_modification_signal" ||
    hasLastmodDiff ||
    hasLastChangedAt
  ) {
    return {
      evidenceType: "sitemap_signal",
      changeDescription: `Sitemap metadata indicates this URL may have been modified (lastmod: ${urlRow.lastmod || "updated"}).`,
    };
  }

  // 4. Baseline Inventory:
  // Initial observation when monitoring began with no prior diff comparison.
  if (
    rawMetaEvidence === "baseline" ||
    rawMetaEvidence === "baseline_inventory" ||
    (!rawMetaEvidence && !urlRow.previous_lastmod && !urlRow.last_changed_at)
  ) {
    return {
      evidenceType: "baseline",
      changeDescription: `Baseline inventory crawl recorded on ${formatDisplayDate(urlRow.first_seen_at)}. Not a new launch.`,
    };
  }

  // 5. Unknown Evidence fallback:
  // Never upgrade to Confirmed New or Confirmed Updated.
  return {
    evidenceType: "unknown",
    changeDescription: rawMetaEvidence
      ? `Observed URL with evidence tag "${rawMetaEvidence}".`
      : "Observed URL with unclassified evidence signal.",
  };
}

interface CompetitorDbRow {
  id: string;
  client_id: string;
  competitor_name: string;
  domain: string;
  source?: string | null;
  status?: string | null;
  competitor_type?: string | null;
  notes?: string | null;
  last_synced_at?: string | null;
  created_at: string;
  updated_at: string;
}

interface FindingEvidence {
  competitor_domain?: string;
  seo_competitor_id?: string;
  keyword_gap_count?: number;
  keyword_gaps?: Array<{
    keyword: string;
    competitor_position?: number | null;
    wexley_position?: number | null;
    search_volume?: number | null;
    keyword_difficulty?: number | null;
    competitor_url?: string | null;
    search_intent?: string | null;
    keyword_priority?: string | null;
  }>;
  top_pages?: Array<{
    url: string;
    best_position?: number;
    top10_keyword_count?: number;
    ranking_keyword_count?: number;
    represented_search_volume?: number;
  }>;
  gain_count?: number;
  loss_count?: number;
  gains?: Array<{
    keyword: string;
    change_type?: string;
    current_url?: string | null;
    previous_url?: string | null;
    search_volume?: number | null;
    current_position?: number | null;
    previous_position?: number | null;
  }>;
  losses?: Array<{
    keyword: string;
    change_type?: string;
    current_url?: string | null;
    previous_url?: string | null;
    search_volume?: number | null;
    current_position?: number | null;
    previous_position?: number | null;
  }>;
  [key: string]: unknown;
}

interface FindingRow {
  id: string;
  client_id: string;
  agent_type?: string | null;
  source?: string | null;
  finding_type?: string;
  title?: string;
  description?: string | null;
  recommendation?: string | null;
  priority?: string | null;
  status?: string;
  fingerprint?: string | null;
  detected_at?: string;
  created_at?: string;
  evidence?: FindingEvidence | null;
}

/**
 * Fetches client-scoped competitors from public.seo_competitors
 * joined with real persisted intelligence from seo_competitor_keywords,
 * seo_findings, and sync_runs in efficient batch queries (0 N+1 queries).
 */
export async function getClientCompetitors(
  clientId: string,
  options?: CompetitorFilterOptions
): Promise<QueryResult<CompetitorItem> & { kpis: { total: number; direct: number; active: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  // 1. Fetch competitors for this client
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

  if (options?.type && options.type !== "all") {
    query = query.ilike("competitor_type", `%${options.type}%`);
  }

  const sortCol = options?.sortBy === "name" ? "competitor_name" : options?.sortBy || "competitor_name";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol === "rankingKeywords" || sortCol === "top3" || sortCol === "top10" || sortCol === "keywordGaps" ? "competitor_name" : sortCol, { ascending });

  const { data: compData, count, error: compError } = await query.range(offset, offset + limit - 1);

  if (compError || !compData) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, direct: 0, active: 0 },
    };
  }

  const competitorsRows = compData as CompetitorDbRow[];

  // 2. Batch fetch keywords for this client in ONE fast query
  const { data: keywordsData } = await supabase
    .from("seo_competitor_keywords")
    .select("competitor_domain, position")
    .eq("client_id", clientId);

  const keywordStatsByDomain = new Map<string, { total: number; top3: number; top10: number }>();
  (keywordsData || []).forEach((kw) => {
    const d = normalizeDomain(kw.competitor_domain || "");
    if (!keywordStatsByDomain.has(d)) {
      keywordStatsByDomain.set(d, { total: 0, top3: 0, top10: 0 });
    }
    const stat = keywordStatsByDomain.get(d)!;
    stat.total++;
    if (typeof kw.position === "number") {
      if (kw.position <= 3) stat.top3++;
      if (kw.position <= 10) stat.top10++;
    }
  });

  // 3. Batch fetch competitor intelligence findings for this client in ONE query
  const { data: findingsData } = await supabase
    .from("seo_findings")
    .select("fingerprint, finding_type, evidence, detected_at")
    .eq("client_id", clientId)
    .eq("agent_type", "competitor_intelligence");

  const findingStatsByDomain = new Map<string, { gaps: number; changes: number; notes?: string }>();
  ((findingsData || []) as FindingRow[]).forEach((f) => {
    const d = normalizeDomain(f.evidence?.competitor_domain || f.fingerprint?.split(":").pop() || "");
    if (!findingStatsByDomain.has(d)) {
      findingStatsByDomain.set(d, { gaps: 0, changes: 0 });
    }
    const stat = findingStatsByDomain.get(d)!;
    if (f.finding_type === "COMPETITOR_KEYWORD_GAP") {
      const gapCount = typeof f.evidence?.keyword_gap_count === "number"
        ? f.evidence.keyword_gap_count
        : Array.isArray(f.evidence?.keyword_gaps)
        ? f.evidence.keyword_gaps.length
        : 0;
      stat.gaps = Math.max(stat.gaps, gapCount);
    } else if (f.finding_type === "COMPETITOR_MEANINGFUL_CHANGE") {
      const g = typeof f.evidence?.gain_count === "number" ? f.evidence.gain_count : (f.evidence?.gains?.length || 0);
      const l = typeof f.evidence?.loss_count === "number" ? f.evidence.loss_count : (f.evidence?.losses?.length || 0);
      stat.changes = g + l;
      if (stat.changes > 0) {
        stat.notes = `${g} gain(s), ${l} loss(es) recorded`;
      }
    }
  });

  // 4. Batch fetch latest sync_runs timestamps for competitor intelligence
  const { data: syncRunsData } = await supabase
    .from("sync_runs")
    .select("completed_at, started_at, status, metadata")
    .eq("client_id", clientId)
    .eq("source", "competitor_intelligence")
    .eq("status", "completed")
    .order("completed_at", { ascending: false });

  const latestSyncByDomain = new Map<string, string>();
  (syncRunsData || []).forEach((r) => {
    const meta = r.metadata as Record<string, unknown> | null;
    const reqComp = typeof meta?.requested_competitor === "string" ? normalizeDomain(meta.requested_competitor) : null;
    const ts = r.completed_at || r.started_at;
    if (reqComp && ts && !latestSyncByDomain.has(reqComp)) {
      latestSyncByDomain.set(reqComp, ts);
    }
  });

  // Map rows to CompetitorItem view-models
  const items: CompetitorItem[] = competitorsRows.map((row) => {
    const norm = normalizeDomain(row.domain);
    const type = mapCompetitorType(row.competitor_type);
    const status: CompetitorStatus = (row.status || "").toLowerCase() === "paused" ? "Paused" : "Active";
    const kwStat = keywordStatsByDomain.get(norm) || { total: 0, top3: 0, top10: 0 };
    const findingStat = findingStatsByDomain.get(norm) || { gaps: 0, changes: 0 };
    const lastCheckedTs = latestSyncByDomain.get(norm) || row.last_synced_at || row.updated_at;

    return {
      id: row.id,
      name: row.competitor_name,
      domain: row.domain,
      type,
      status,
      rankingKeywords: kwStat.total,
      top3: kwStat.top3,
      top10: kwStat.top10,
      keywordGaps: findingStat.gaps,
      recentChanges: findingStat.changes,
      recentChangesDescription: findingStat.notes || row.notes || "Monitored for rankings and website changes",
      recentChangesType: findingStat.changes > 0 ? "changes" : "sitemap_signal",
      lastCheckedAt: formatDisplayDate(lastCheckedTs),
      createdAt: formatDisplayDate(row.created_at),
      notes: row.notes || undefined,
    };
  });

  // In-memory sort if sorting by joined metrics
  if (options?.sortBy === "rankingKeywords" || options?.sortBy === "top3" || options?.sortBy === "top10" || options?.sortBy === "keywordGaps") {
    const field = options.sortBy;
    items.sort((a, b) => {
      const valA = a[field];
      const valB = b[field];
      return ascending ? valA - valB : valB - valA;
    });
  }

  // 5. KPIs across ALL client competitors
  const { data: allClientComps } = await supabase
    .from("seo_competitors")
    .select("id, competitor_type, status")
    .eq("client_id", clientId);

  const total = allClientComps ? allClientComps.length : count || items.length;
  let direct = 0;
  let active = 0;

  (allClientComps || competitorsRows).forEach((c) => {
    const type = mapCompetitorType(c.competitor_type);
    const status = (c.status || "").toLowerCase();
    if (type === "Direct Competitor") direct++;
    if (status !== "paused" && status !== "archived") active++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: { total, direct, active },
  };
}

/**
 * Fetches full competitor intelligence detail for a single competitor from Supabase.
 * Strictly reads Supabase. NEVER invokes n8n or triggers external APIs on page load.
 */
export async function getCompetitorDetail(
  clientId: string,
  idOrDomain: string
): Promise<CompetitorDetailData | null> {
  const supabase = await createClient();

  const norm = normalizeDomain(idOrDomain);

  // 1. Fetch competitor record strictly client-scoped
  const { data: compRows, error: compErr } = await supabase
    .from("seo_competitors")
    .select("*")
    .eq("client_id", clientId)
    .or(`id.eq.${idOrDomain},domain.eq.${norm},domain.ilike.${norm}%,domain.ilike.%.${norm}%`)
    .limit(1);

  if (compErr || !compRows || compRows.length === 0) {
    return null;
  }

  const compRow = compRows[0] as CompetitorDbRow;
  const competitorDomain = normalizeDomain(compRow.domain);

  // 2. Fetch Ranking Keywords from public.seo_competitor_keywords
  const { data: keywordsData } = await supabase
    .from("seo_competitor_keywords")
    .select("*")
    .eq("client_id", clientId)
    .eq("competitor_domain", compRow.domain)
    .order("position", { ascending: true });

  // 2b. Fetch Historical Ranking Snapshots from public.seo_competitor_snapshots
  const { data: compSnapshots } = await supabase
    .from("seo_competitor_snapshots")
    .select("id, snapshot_date, keyword_count, top_3_count, top_10_count, top_20_count, gains, losses, fetched_at")
    .eq("client_id", clientId)
    .or(`competitor_id.eq.${compRow.id},competitor_domain.eq.${compRow.domain}`)
    .order("snapshot_date", { ascending: true });

  // 2c. Fetch Historical Keyword Position Snapshots from public.seo_competitor_keyword_snapshots
  const { data: kwSnapshots } = await supabase
    .from("seo_competitor_keyword_snapshots")
    .select("keyword, position, captured_at, url")
    .eq("client_id", clientId)
    .or(`competitor_id.eq.${compRow.id},competitor_domain.eq.${compRow.domain}`)
    .order("captured_at", { ascending: false })
    .limit(300);

  const keywords: CompetitorKeywordItem[] = (keywordsData || []).map((kw) => {
    const rawIntent = (kw.search_intent || "Commercial").toLowerCase();
    const intent = rawIntent.includes("info")
      ? "Informational"
      : rawIntent.includes("trans")
      ? "Transactional"
      : rawIntent.includes("nav")
      ? "Navigational"
      : "Commercial";

    let prevRank = typeof kw.previous_position === "number" ? kw.previous_position : null;
    if (prevRank === null && kwSnapshots && kwSnapshots.length > 0) {
      const earlierSnap = kwSnapshots.find(
        (s) => s.keyword.toLowerCase() === kw.keyword.toLowerCase() && s.position !== kw.position
      );
      if (earlierSnap && typeof earlierSnap.position === "number") {
        prevRank = earlierSnap.position;
      }
    }
    const currRank = typeof kw.position === "number" ? kw.position : 99;
    const change = prevRank !== null ? prevRank - currRank : null;

    return {
      id: kw.id,
      keyword: kw.keyword,
      volume: typeof kw.search_volume === "number" ? kw.search_volume : null,
      difficulty: typeof kw.keyword_difficulty === "number" ? kw.keyword_difficulty : null,
      competitorRank: currRank,
      previousRank: prevRank,
      change,
      competitorUrl: kw.url || `https://${compRow.domain}`,
      intent,
      lastCheckedAt: formatDisplayDate(kw.fetched_at || kw.updated_at),
    };
  });

  const latestSnapshot = compSnapshots && compSnapshots.length > 0 ? compSnapshots[compSnapshots.length - 1] : null;
  const rankingKeywordsCount = keywords.length || latestSnapshot?.keyword_count || 0;
  const top3Count = keywords.length > 0
    ? keywords.filter((k) => k.competitorRank <= 3).length
    : (latestSnapshot?.top_3_count || 0);
  const top10Count = keywords.length > 0
    ? keywords.filter((k) => k.competitorRank <= 10).length
    : (latestSnapshot?.top_10_count || 0);

  // 3. Fetch Competitor Findings from public.seo_findings
  const { data: findingsData } = await supabase
    .from("seo_findings")
    .select("*")
    .eq("client_id", clientId)
    .eq("agent_type", "competitor_intelligence")
    .or(`fingerprint.ilike.%${competitorDomain}%,evidence->>competitor_domain.eq.${compRow.domain},evidence->>seo_competitor_id.eq.${compRow.id}`);

  const allFindings = (findingsData || []) as FindingRow[];
  const gapFinding = allFindings.find((f) => f.finding_type === "COMPETITOR_KEYWORD_GAP");
  const changeFinding = allFindings.find((f) => f.finding_type === "COMPETITOR_MEANINGFUL_CHANGE");

  // Map Keyword Gaps
  const rawGaps = gapFinding?.evidence?.keyword_gaps || [];
  const keywordGaps: KeywordGapItem[] = rawGaps.map((g, idx) => {
    const compPos = typeof g.competitor_position === "number" ? g.competitor_position : 99;
    const wexPos = typeof g.wexley_position === "number" ? g.wexley_position : null;
    const opportunity = (g.keyword_priority === "P1_SOFA" || compPos <= 3) ? "High" : compPos <= 10 ? "Medium" : "Low";

    return {
      id: `gap-${idx}`,
      keyword: g.keyword,
      volume: typeof g.search_volume === "number" ? g.search_volume : null,
      difficulty: typeof g.keyword_difficulty === "number" ? g.keyword_difficulty : null,
      competitorRank: compPos,
      wexleyRank: wexPos,
      competitorUrl: g.competitor_url || `https://${compRow.domain}`,
      wexleyUrl: null,
      opportunity,
      opportunityReason: wexPos === null
        ? `Competitor ranks #${compPos} while your store does not rank in the top 100.`
        : `Competitor ranks #${compPos} (${wexPos - compPos} positions ahead of your rank #${wexPos}).`,
    };
  });

  // Map Ranking Changes
  const rankingChanges: RankingChangeItem[] = [];
  (changeFinding?.evidence?.gains || []).forEach((g, idx) => {
    const prev = typeof g.previous_position === "number" ? g.previous_position : null;
    const curr = typeof g.current_position === "number" ? g.current_position : null;
    rankingChanges.push({
      id: `rc-gain-${idx}`,
      keyword: g.keyword,
      previousRank: prev,
      currentRank: curr,
      change: (prev !== null && curr !== null) ? prev - curr : null,
      movementType: curr !== null && curr <= 10 && (prev === null || prev > 10) ? "Entered Top 10" : "Gain",
      url: g.current_url || g.previous_url || `https://${compRow.domain}`,
      detectedAt: formatDisplayDate(changeFinding?.detected_at || changeFinding?.created_at),
    });
  });

  (changeFinding?.evidence?.losses || []).forEach((l, idx) => {
    const prev = typeof l.previous_position === "number" ? l.previous_position : null;
    const curr = typeof l.current_position === "number" ? l.current_position : null;
    rankingChanges.push({
      id: `rc-loss-${idx}`,
      keyword: l.keyword,
      previousRank: prev,
      currentRank: curr,
      change: (prev !== null && curr !== null) ? prev - curr : null,
      movementType: l.change_type === "LOST" || curr === null ? "Dropped Out" : (prev !== null && prev <= 10 && curr > 10) ? "Left Top 10" : "Loss",
      url: l.current_url || l.previous_url || `https://${compRow.domain}`,
      detectedAt: formatDisplayDate(changeFinding?.detected_at || changeFinding?.created_at),
    });
  });

  // If no change finding was recorded, derive ranking changes from seo_competitor_keywords where previous_position exists
  if (rankingChanges.length === 0) {
    keywords
      .filter((k) => k.previousRank !== null && k.change !== null && k.change !== 0)
      .slice(0, 15)
      .forEach((k, idx) => {
        rankingChanges.push({
          id: `rc-kw-${idx}`,
          keyword: k.keyword,
          previousRank: k.previousRank,
          currentRank: k.competitorRank,
          change: k.change,
          movementType: (k.change || 0) > 0 ? "Gain" : "Loss",
          url: k.competitorUrl,
          detectedAt: k.lastCheckedAt,
        });
      });
  }

  // 4. Fetch Website Changes & URL Inventory from public.seo_competitor_urls
  const { data: urlsData, count: totalUrlsCount } = await supabase
    .from("seo_competitor_urls")
    .select("*", { count: "exact" })
    .eq("client_id", clientId)
    .eq("competitor_domain", compRow.domain)
    .order("lastmod", { ascending: false })
    .limit(500);

  const allUrls = urlsData || [];

  // Group URL categories for baselineBreakdown
  const catCounts: Record<string, number> = {
    Product: 0,
    Collection: 0,
    Page: 0,
    Blog: 0,
    Other: 0,
  };

  const websiteChanges: WebsiteChangeItem[] = [];

  allUrls.forEach((u) => {
    const uType = mapUrlType(u.url_type);
    catCounts[uType] = (catCounts[uType] || 0) + 1;

    // Use deterministic website change evidence normalizer
    const { evidenceType, changeDescription } = normalizeWebsiteChangeEvidence({
      first_seen_at: u.first_seen_at,
      lastmod: u.lastmod,
      previous_lastmod: u.previous_lastmod,
      last_changed_at: u.last_changed_at,
      metadata: u.metadata as Record<string, unknown> | null,
    });

    websiteChanges.push({
      id: u.id,
      url: u.url,
      urlType: uType,
      evidenceType,
      firstSeenAt: formatDisplayDate(u.first_seen_at),
      detectedAt: formatDisplayDate(u.last_seen_at || u.first_seen_at),
      lastmod: u.lastmod || undefined,
      previousLastmod: u.previous_lastmod || undefined,
      changeDescription,
      status: "Live",
    });
  });

  const earliestDate = allUrls.length > 0 ? formatDisplayDate(allUrls[allUrls.length - 1].first_seen_at) : "Oct 2026";
  const baselineBreakdown = {
    total: totalUrlsCount || allUrls.length,
    baselineDate: earliestDate,
    categories: [
      { category: "Product" as const, count: catCounts.Product },
      { category: "Collection" as const, count: catCounts.Collection },
      { category: "Page" as const, count: catCounts.Page },
      { category: "Blog" as const, count: catCounts.Blog },
      { category: "Other" as const, count: catCounts.Other },
    ],
  };

  // 5. Fetch latest successful SEO-13 run from public.sync_runs
  const { data: syncRunsData } = await supabase
    .from("sync_runs")
    .select("id, status, started_at, completed_at, metadata")
    .eq("client_id", clientId)
    .eq("source", "competitor_intelligence")
    .eq("status", "completed")
    .order("completed_at", { ascending: false });

  const latestCompRun = (syncRunsData || []).find((r) => {
    const meta = r.metadata as Record<string, unknown> | null;
    return meta?.requested_competitor === compRow.domain || JSON.stringify(meta || {}).includes(compRow.domain);
  });

  const lastAnalysisTimestamp = latestCompRun?.completed_at || latestCompRun?.started_at || compRow.last_synced_at || compRow.updated_at;

  const competitorItem: CompetitorItem = {
    id: compRow.id,
    name: compRow.competitor_name,
    domain: compRow.domain,
    type: mapCompetitorType(compRow.competitor_type),
    status: (compRow.status || "").toLowerCase() === "paused" ? "Paused" : "Active",
    rankingKeywords: rankingKeywordsCount,
    top3: top3Count,
    top10: top10Count,
    keywordGaps: keywordGaps.length,
    recentChanges: rankingChanges.length,
    recentChangesDescription: compRow.notes || (rankingChanges.length > 0 ? `${rankingChanges.length} ranking changes recorded` : "Monitored for rankings and website changes"),
    recentChangesType: rankingChanges.length > 0 ? "changes" : "sitemap_signal",
    lastCheckedAt: formatDisplayDate(lastAnalysisTimestamp),
    createdAt: formatDisplayDate(compRow.created_at),
    notes: compRow.notes || undefined,
  };

  // 6. Top Threats & Recent Signals synthesis
  const topThreats = keywordGaps
    .filter((g) => g.opportunity === "High" || (g.volume !== null && g.volume >= 1000))
    .slice(0, 5)
    .map((g) => ({
      severity: g.opportunity === "High" ? ("HIGH" as const) : ("MEDIUM" as const),
      keyword: g.keyword,
      competitorRank: g.competitorRank,
      wexleyRank: g.wexleyRank,
      gapPositions: g.wexleyRank !== null ? g.wexleyRank - g.competitorRank : g.competitorRank,
      volume: g.volume || 500,
      url: g.competitorUrl,
    }));

  const recentSignals: CompetitorDetailData["recentSignals"] = [];
  rankingChanges.slice(0, 3).forEach((rc) => {
    recentSignals.push({
      type: rc.movementType === "Gain" || rc.movementType === "Entered Top 10" ? "Ranking Gain" : "Ranking Loss",
      title: rc.keyword,
      detail: rc.change !== null ? `${rc.change > 0 ? "Gained" : "Lost"} ${Math.abs(rc.change)} positions (Rank #${rc.currentRank || "Out"})` : `Rank #${rc.currentRank || "Out"}`,
      date: rc.detectedAt,
    });
  });

  if (websiteChanges.some((w) => w.evidenceType === "sitemap_signal" || w.evidenceType === "confirmed_updated")) {
    recentSignals.push({
      type: "Website Signal",
      title: "Sitemap Modification Signals",
      detail: `${allUrls.length} monitored URLs inventoried`,
      date: competitorItem.lastCheckedAt,
    });
  }

  // Trend history snapshots from public.seo_competitor_snapshots
  const rankingTrendHistory = (compSnapshots && compSnapshots.length > 0)
    ? compSnapshots.map((s) => ({
        date: formatDisplayDate(s.snapshot_date || s.fetched_at),
        gains: Array.isArray(s.gains) ? s.gains.length : 0,
        losses: Array.isArray(s.losses) ? s.losses.length : 0,
        top10Count: typeof s.top_10_count === "number" ? s.top_10_count : top10Count,
      }))
    : [
        {
          date: competitorItem.lastCheckedAt,
          gains: rankingChanges.filter((r) => r.movementType === "Gain" || r.movementType === "Entered Top 10").length,
          losses: rankingChanges.filter((r) => r.movementType === "Loss" || r.movementType === "Dropped Out" || r.movementType === "Left Top 10").length,
          top10Count,
        },
      ];

  return {
    competitor: competitorItem,
    topThreats,
    recentSignals,
    keywords,
    keywordGaps,
    rankingChanges,
    rankingTrendHistory,
    websiteChanges,
    baselineBreakdown,
  };
}

/**
 * Creates a competitor in public.seo_competitors with client scoping and duplicate domain protection.
 */
export async function addCompetitor(
  clientId: string,
  data: {
    name: string;
    domain: string;
    type?: CompetitorType;
  }
): Promise<{ success: boolean; competitor?: CompetitorItem; error?: string; isDuplicate?: boolean }> {
  const supabase = await createClient();
  const cleanDomain = normalizeDomain(data.domain);

  if (!cleanDomain) {
    return { success: false, error: "A valid competitor domain is required." };
  }

  // Duplicate safety check
  const { data: existing } = await supabase
    .from("seo_competitors")
    .select("id, competitor_name, domain")
    .eq("client_id", clientId)
    .eq("domain", cleanDomain)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: `A competitor with domain "${cleanDomain}" is already monitored.`,
      isDuplicate: true,
    };
  }

  const { data: created, error } = await supabase
    .from("seo_competitors")
    .insert({
      client_id: clientId,
      competitor_name: data.name.trim(),
      domain: cleanDomain,
      competitor_type: (data.type || "Direct Competitor").toLowerCase().replace(" competitor", ""),
      status: "active",
      source: "manual",
    })
    .select()
    .single();

  if (error || !created) {
    return {
      success: false,
      error: error?.message || "Failed to create competitor.",
    };
  }

  return {
    success: true,
    competitor: {
      id: created.id,
      name: created.competitor_name,
      domain: created.domain,
      type: mapCompetitorType(created.competitor_type),
      status: "Active",
      rankingKeywords: 0,
      top3: 0,
      top10: 0,
      keywordGaps: 0,
      recentChanges: 0,
      recentChangesDescription: "Monitoring initialized",
      recentChangesType: "sitemap_signal",
      lastCheckedAt: formatDisplayDate(created.created_at),
      createdAt: formatDisplayDate(created.created_at),
    },
  };
}
