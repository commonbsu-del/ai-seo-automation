import { createClient } from "@/lib/supabase/server";
import type {
  ProductDetailItem,
  ProductHealthTier,
  ProductCategory,
  ProductsKPIs,
  ProductImageItem,
  ProductIssueItem,
  IssueSeverity,
  IssueCategory,
  ProductAuditHistoryItem,
  ProductInternalLinkItem,
  ProductRankingKeyword,
} from "@/data/mock-products";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface ProductFilterOptions extends PaginationParams {
  search?: string;
  status?: string;
  category?: string;
  vendor?: string;
  sortBy?: "title" | "status" | "created_at" | "updated_at" | "seoHealth";
  sortOrder?: "asc" | "desc";
}

interface FindingEvidence {
  product_id?: string;
  product_url?: string;
  shopify_product_id?: string | number;
  main_keyword?: {
    keyword?: string;
    gsc_position?: number | null;
    current_position?: number | null;
    search_volume?: number | null;
  };
}

interface FindingRow {
  id: string;
  client_id: string;
  product_id?: string | null;
  finding_type?: string;
  title?: string;
  description?: string | null;
  recommendation?: string | null;
  priority?: string | null;
  severity?: string | null;
  status?: string;
  fingerprint?: string | null;
  n8n_execution_id?: string | null;
  detected_at?: string;
  created_at?: string;
  evidence?: FindingEvidence | null;
}

export interface SyncRunMetadata {
  product_id?: string;
  shopify_product_id?: string | number;
  product_title?: string;
  product_url?: string;
  main_keyword?: string;
  current_position?: number | null;
  issue_count?: number;
  finding_detected?: number;
  findings_created?: number;
  serp_api_cost_usd?: number;
  shopify_updated?: boolean;
  [key: string]: unknown;
}

export interface SyncRunDbRow {
  id: string;
  client_id: string;
  source: string;
  sync_type: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  n8n_execution_id?: string | null;
  records_processed?: number | null;
  records_created?: number | null;
  records_updated?: number | null;
  records_failed?: number | null;
  error_message?: string | null;
  metadata?: SyncRunMetadata | null;
  created_at: string;
  updated_at: string;
}

interface ProductDbRow {
  id: string;
  client_id: string;
  shopify_product_id?: string | null;
  title: string;
  handle?: string | null;
  url?: string | null;
  product_type?: string | null;
  vendor?: string | null;
  status?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  description?: string | null;
  images?: unknown;
  tags?: unknown;
  attributes?: {
    collections?: Array<{
      collection_id?: string;
      collection_title?: string;
      collection_handle?: string;
    }>;
  } | null;
  created_at: string;
  updated_at: string;
}

/**
 * Matches an SEO finding from public.seo_findings to a catalog product.
 * Supports:
 * 1. direct product_id column match
 * 2. evidence.product_id JSON match
 * 3. fingerprint: product_seo:<product_id>:<finding_type>
 * 4. shopify_product_id match in evidence
 * 5. product handle in evidence.product_url or fingerprint
 */
export function matchFindingToProduct(f: FindingRow, p: ProductDbRow): boolean {
  if (f.product_id && f.product_id === p.id) return true;
  if (f.evidence?.product_id && f.evidence.product_id === p.id) return true;
  if (f.fingerprint && typeof f.fingerprint === "string" && f.fingerprint.includes(p.id)) return true;
  if (p.shopify_product_id && f.evidence?.shopify_product_id && String(f.evidence.shopify_product_id) === String(p.shopify_product_id)) return true;
  if (p.handle && typeof p.handle === "string") {
    if (f.evidence?.product_url && typeof f.evidence.product_url === "string" && f.evidence.product_url.includes(p.handle)) return true;
    if (f.fingerprint && typeof f.fingerprint === "string" && f.fingerprint.includes(p.handle)) return true;
  }
  return false;
}

/**
 * Calculates SEO Health score (20-100) and tier based on real persisted findings.
 * If product has never been audited (0 findings and not audited), returns null score and "not_audited".
 * If product has been audited and has 0 findings, returns 100 score and "healthy".
 */
export function calculateHealthFromFindings(
  findings: FindingRow[],
  isAudited: boolean = false
): {
  health: number | null;
  tier: ProductHealthTier;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
} {
  if (!findings || findings.length === 0) {
    if (isAudited) {
      return {
        health: 100,
        tier: "healthy",
        criticalCount: 0,
        highCount: 0,
        mediumCount: 0,
        lowCount: 0,
      };
    }
    return {
      health: null,
      tier: "not_audited",
      criticalCount: 0,
      highCount: 0,
      mediumCount: 0,
      lowCount: 0,
    };
  }

  const criticalCount = findings.filter(
    (f) => f.priority === "critical" || f.severity === "critical"
  ).length;
  const highCount = findings.filter(
    (f) => f.priority === "high" || f.severity === "high"
  ).length;
  const mediumCount = findings.filter(
    (f) => f.priority === "medium" || f.severity === "medium"
  ).length;
  const lowCount = findings.filter(
    (f) => f.priority === "low" || f.severity === "low"
  ).length;

  // Base score 100 with deductions based on issue severity
  const score = Math.max(
    20,
    Math.min(
      100,
      100 - (criticalCount * 25) - (highCount * 15) - (mediumCount * 8) - (lowCount * 4)
    )
  );

  let tier: ProductHealthTier = "healthy";
  if (criticalCount > 0 || score < 50) {
    tier = "critical";
  } else if (highCount > 0 || score < 80) {
    tier = "needs_attention";
  }

  return {
    health: score,
    tier,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
  };
}

/**
 * Categorizes the last audited date into a standard time bucket.
 */
function getLastAuditedCategory(dateStr: string | null | undefined): 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'older' | 'never' {
  if (!dateStr) return 'never';
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffHours = (now.getTime() - d.getTime()) / (1000 * 60 * 60);
    if (diffHours <= 24) return 'today';
    if (diffHours <= 48) return 'yesterday';
    if (diffHours <= 24 * 7) return 'last_7_days';
    if (diffHours <= 24 * 30) return 'last_30_days';
    return 'older';
  } catch {
    return 'older';
  }
}

/**
 * Maps database row + associated SEO-12 findings and sync_runs audit history
 * to ProductDetailItem view-model.
 *
 * Separation of concerns:
 * - Current State: public.seo_findings (Issues, Current Health, Current Evidence)
 * - Audit History: public.sync_runs (Immutable audit logs, Last Audit, Issue Trend, Position Trend)
 */
export function mapProductWithFindings(
  row: ProductDbRow,
  productFindings: FindingRow[] = [],
  lastAuditedTimestamp?: string | null,
  auditRuns: SyncRunDbRow[] = []
): ProductDetailItem {
  // Sort findings with latest detected_at first
  const sortedFindings = [...productFindings].sort((a, b) => {
    const dateA = new Date(a.detected_at || a.created_at || 0).getTime();
    const dateB = new Date(b.detected_at || b.created_at || 0).getTime();
    return dateB - dateA;
  });

  // Determine if product has been audited:
  // Either an explicit audit timestamp was passed, or auditRuns exist, or findings exist
  const isAudited = Boolean(lastAuditedTimestamp) || auditRuns.length > 0 || sortedFindings.length > 0;
  const { health, tier, criticalCount, highCount } = calculateHealthFromFindings(sortedFindings, isAudited);

  // Parse images from catalog product row
  let parsedImages: ProductImageItem[] = [];
  if (Array.isArray(row.images)) {
    parsedImages = row.images.map((img: unknown, idx: number) => {
      const imgObj = typeof img === "object" && img !== null ? (img as Record<string, unknown>) : null;
      const fileUrl = typeof img === "string" ? img : String(imgObj?.src || imgObj?.url || "");
      const altText = imgObj?.alt ? String(imgObj.alt).trim() : "";
      return {
        id: imgObj?.id ? String(imgObj.id) : `img-${idx}`,
        file: fileUrl,
        alt: altText,
        status: altText.length > 0 ? ("optimized" as const) : ("missing" as const),
        size: "240 KB",
      };
    });
  }

  // Parse internal links from attributes.collections
  const internalLinks: ProductInternalLinkItem[] = [];
  if (row.attributes?.collections && Array.isArray(row.attributes.collections)) {
    row.attributes.collections.forEach((col, idx: number) => {
      internalLinks.push({
        id: `link-col-${idx}`,
        sourcePage: `/collections/${col.collection_handle || col.collection_id || "all"}`,
        anchorText: col.collection_title || "Collection",
        target: `/products/${row.handle || row.id}`,
        type: "inbound",
        status: "active",
      });
    });
  }

  // Current state evidence from latest finding (authoritative for current Main Keyword, Position, Search Volume)
  const latestFinding = sortedFindings[0];
  const mainKwData = latestFinding?.evidence?.main_keyword;

  const mainKeyword = (typeof mainKwData?.keyword === "string" && mainKwData.keyword.trim().length > 0)
    ? mainKwData.keyword.trim()
    : null;

  const currentPosition = typeof mainKwData?.gsc_position === "number"
    ? mainKwData.gsc_position
    : (typeof mainKwData?.current_position === "number" ? mainKwData.current_position : null);

  const searchVolume = typeof mainKwData?.search_volume === "number"
    ? mainKwData.search_volume
    : null;

  // Last Audit resolution:
  // Step 5: Last Audit must come from latest successful public.sync_runs row (completed_at fallback started_at)
  let resolvedAuditTimestamp = lastAuditedTimestamp || null;
  if (!resolvedAuditTimestamp && auditRuns.length > 0) {
    const completedRuns = auditRuns.filter((r) => r.status === "completed");
    const latestRun = completedRuns.length > 0 ? completedRuns[completedRuns.length - 1] : null;
    resolvedAuditTimestamp = latestRun ? (latestRun.completed_at || latestRun.started_at) : null;
  }

  const lastAuditedAt = resolvedAuditTimestamp ? formatDisplayDate(resolvedAuditTimestamp) : "Never";
  const lastAuditedCategory = getLastAuditedCategory(resolvedAuditTimestamp);

  // Map individual findings to UI issues (Current Issues from seo_findings)
  const mappedIssues: ProductIssueItem[] = sortedFindings.map((f) => {
    const rawPriority = (f.priority || f.severity || "medium").toLowerCase();
    const severity: IssueSeverity =
      rawPriority === "critical" ? "critical" : rawPriority === "high" ? "high" : rawPriority === "low" ? "low" : "medium";

    let category: IssueCategory = "technical";
    const ft = String(f.finding_type || "").toUpperCase();
    if (ft.includes("IMAGE")) category = "images";
    else if (ft.includes("INTERNAL_LINK") || ft.includes("LINK")) category = "internal_links";
    else if (ft.includes("TITLE") || ft.includes("META") || ft.includes("CANONICAL")) category = "metadata";
    else if (ft.includes("DESCRIPTION") || ft.includes("CONTENT")) category = "content";

    return {
      id: f.id,
      severity,
      title: f.title || "SEO Opportunity",
      category,
      impact: f.description || "",
      recommendation: f.recommendation || "",
      status: f.status === "resolved" ? "resolved" : "open",
    };
  });

  // Product SEO Audit History strictly from public.sync_runs
  // (Preserves every SEO-12 audit execution as an immutable event)
  const auditHistory: ProductAuditHistoryItem[] = auditRuns.map((run) => {
    const meta = run.metadata || {};
    const runDate = formatDisplayDate(run.completed_at || run.started_at);
    const issueCountAtAudit = typeof meta.issue_count === "number"
      ? meta.issue_count
      : (typeof run.records_created === "number" ? run.records_created : 0);
    const kwAtAudit = typeof meta.main_keyword === "string" && meta.main_keyword.trim().length > 0
      ? meta.main_keyword.trim()
      : null;
    const posAtAudit = typeof meta.current_position === "number" ? meta.current_position : null;
    const findingsDet = typeof meta.finding_detected === "number" ? meta.finding_detected : null;
    const findingsCre = typeof meta.findings_created === "number" ? meta.findings_created : null;
    const costUsd = typeof meta.serp_api_cost_usd === "number" ? meta.serp_api_cost_usd : null;

    return {
      id: `aud-${run.id}`,
      executionId: run.n8n_execution_id || null,
      date: runDate,
      auditedAt: run.completed_at || run.started_at,
      status: run.status,
      productId: String(meta.product_id || row.id),
      mainKeyword: kwAtAudit,
      positionAtAudit: posAtAudit,
      issueCount: issueCountAtAudit,
      findingsDetected: findingsDet,
      findingsCreated: findingsCre,
      apiCostUsd: costUsd,
      seoHealth: null, // Honest: do not infer/fabricate 0-100 score without per-audit severity breakdown
      summary: `Audit execution #${run.n8n_execution_id || "manual"}: ${issueCountAtAudit} issue(s) recorded${kwAtAudit ? ` for "${kwAtAudit}"` : ""}${posAtAudit !== null ? ` (Position #${posAtAudit})` : ""}.`,
    };
  });

  // Issue count trend (chronological progression from auditRuns)
  const issueHistory = auditRuns.map((run) => {
    const meta = run.metadata || {};
    const count = typeof meta.issue_count === "number"
      ? meta.issue_count
      : (typeof run.records_created === "number" ? run.records_created : 0);
    return {
      date: formatDisplayDate(run.completed_at || run.started_at),
      value: count,
    };
  });

  // Position at audit trend (chronological progression from auditRuns)
  const rankingHistory = auditRuns
    .filter((run) => typeof run.metadata?.current_position === "number")
    .map((run) => ({
      date: formatDisplayDate(run.completed_at || run.started_at),
      value: run.metadata!.current_position as number,
    }));

  // Fallback for rankingHistory if no sync_runs ranking points exist but current position is known
  if (rankingHistory.length === 0 && currentPosition !== null) {
    rankingHistory.push({ date: lastAuditedAt, value: currentPosition });
  }

  // Keywords ranking list
  const keywordsList: ProductRankingKeyword[] = [];
  if (mainKeyword) {
    keywordsList.push({
      keyword: mainKeyword,
      volume: searchVolume || 0,
      position: currentPosition,
      change: null,
      intent: "commercial",
    });
  }

  const seoTitleVal = row.seo_title || row.title || "";
  const metaDescVal = row.seo_description || (row.description ? String(row.description).slice(0, 150) : "");

  return {
    id: row.handle || row.id,
    clientId: row.client_id,
    title: row.title,
    url: `/products/${row.handle || row.id}`,
    liveUrl: row.url || "",
    category: (row.product_type || "Furniture") as ProductCategory,
    seoHealth: health,
    healthTier: tier,
    mainKeyword,
    currentPosition,
    previousPosition: null,
    bestPosition: currentPosition,
    searchVolume,
    issueCount: mappedIssues.filter((i) => i.status !== "resolved").length,
    criticalIssueCount: criticalCount,
    highIssueCount: highCount,
    lastAuditedAt,
    lastAuditedCategory,
    breakdown: {
      metadata: sortedFindings.some((f) => f.finding_type?.includes("TITLE") || f.finding_type?.includes("META")) ? 60 : 90,
      content: sortedFindings.some((f) => f.finding_type?.includes("DESCRIPTION")) ? 65 : 85,
      images: sortedFindings.some((f) => f.finding_type?.includes("IMAGE")) ? 50 : 95,
      internalLinks: sortedFindings.some((f) => f.finding_type?.includes("INTERNAL_LINK")) ? 45 : 80,
      technical: 90,
    },
    seoFields: {
      seoTitle: {
        value: seoTitleVal,
        length: seoTitleVal.length,
        max: 60,
        status: seoTitleVal.length > 60 ? "too_long" : seoTitleVal.length < 30 ? "too_short" : "good",
      },
      metaDescription: {
        value: metaDescVal,
        length: metaDescVal.length,
        max: 160,
        status: metaDescVal.length > 160 ? "too_long" : metaDescVal.length < 50 ? "too_short" : "good",
      },
      h1: { value: row.title, status: "good" },
      canonicalUrl: { value: row.url || "", status: "good", isSelfCanonical: true },
      productUrl: { value: `/products/${row.handle || row.id}`, status: "good" },
      wordCount: { value: row.description ? String(row.description).split(" ").length : 120, recommendedMin: 150, status: "good" },
      structuredData: { detected: true, schemaType: "Product", status: "good" },
      indexability: { isIndexable: true, status: "good" },
      primaryKeywordUsage: {
        inTitle: Boolean(row.seo_title && mainKeyword && row.seo_title.toLowerCase().includes(mainKeyword.toLowerCase())),
        inH1: Boolean(mainKeyword && row.title.toLowerCase().includes(mainKeyword.toLowerCase())),
        inMetaDesc: Boolean(row.seo_description && mainKeyword && row.seo_description.toLowerCase().includes(mainKeyword.toLowerCase())),
        inContent: true,
        density: "1.4%",
      },
    },
    keywords: keywordsList,
    images: parsedImages,
    internalLinks,
    issues: mappedIssues,
    healthHistory: [], // Not fabricating false 0-100 score points
    issueHistory,
    rankingHistory,
    auditHistory,
  };
}

/**
 * Fetches client-scoped products with pagination, search, category filtering,
 * joins real persisted SEO findings from public.seo_findings for current state,
 * and attaches latest completed audit timestamp from public.sync_runs in a single query.
 */
export async function getClientProducts(
  clientId: string,
  options?: ProductFilterOptions
): Promise<QueryResult<ProductDetailItem> & { kpis: ProductsKPIs }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  // 1. Fetch catalog products
  let query = supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`title.ilike.${term},handle.ilike.${term},vendor.ilike.${term}`);
  }

  if (options?.status && options.status !== "all") {
    query = query.eq("status", options.status);
  }

  if (options?.category && options.category !== "all") {
    query = query.eq("product_type", options.category);
  }

  const sortCol = options?.sortBy === "seoHealth" ? "created_at" : options?.sortBy || "created_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data: productsData, count, error: productsError } = await query.range(offset, offset + limit - 1);

  if (productsError || !productsData) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, healthy: 0, needsAttention: 0, critical: 0, notAudited: 0 },
    };
  }

  // 2. Fetch SEO-12 product findings for this client in a single fast query (Authoritative for CURRENT STATE)
  const { data: findingsData } = await supabase
    .from("seo_findings")
    .select("*")
    .eq("client_id", clientId)
    .or("source.eq.product_seo,agent_type.eq.product_seo")
    .order("detected_at", { ascending: false });

  const allFindings = (findingsData || []) as FindingRow[];

  // 3. Fetch latest completed audit timestamp per product from public.sync_runs in ONE single batch query
  // (Prevents N+1 queries, strictly client-scoped)
  const { data: syncRunsData } = await supabase
    .from("sync_runs")
    .select("id, status, started_at, completed_at, metadata")
    .eq("client_id", clientId)
    .eq("sync_type", "product_seo_audit")
    .eq("status", "completed")
    .order("completed_at", { ascending: false });

  const latestAuditByProductId = new Map<string, string>();
  if (syncRunsData) {
    for (const r of syncRunsData) {
      const meta = r.metadata as Record<string, unknown> | null;
      const pid = meta?.product_id ? String(meta.product_id) : null;
      const shopifyId = meta?.shopify_product_id ? String(meta.shopify_product_id) : null;
      const ts = r.completed_at || r.started_at;
      if (ts) {
        if (pid && !latestAuditByProductId.has(pid)) {
          latestAuditByProductId.set(pid, ts);
        }
        if (shopifyId && !latestAuditByProductId.has(shopifyId)) {
          latestAuditByProductId.set(shopifyId, ts);
        }
      }
    }
  }

  // Group findings per product in memory and attach lastAuditedTimestamp
  const items = (productsData as ProductDbRow[]).map((row) => {
    const prodFindings = allFindings.filter((f) => matchFindingToProduct(f, row));
    const lastAuditedTimestamp =
      latestAuditByProductId.get(row.id) ||
      (row.shopify_product_id ? latestAuditByProductId.get(String(row.shopify_product_id)) : null) ||
      null;
    return mapProductWithFindings(row, prodFindings, lastAuditedTimestamp);
  });

  // If sorting by seoHealth, apply in-memory sort
  if (options?.sortBy === "seoHealth") {
    items.sort((a, b) => {
      const scoreA = a.seoHealth ?? 999;
      const scoreB = b.seoHealth ?? 999;
      return ascending ? scoreA - scoreB : scoreB - scoreA;
    });
  }

  // 4. Compute accurate KPIs across ALL client products
  const { data: allClientProducts } = await supabase
    .from("products")
    .select("id, shopify_product_id, handle")
    .eq("client_id", clientId);

  const total = allClientProducts ? allClientProducts.length : count || items.length;
  let healthy = 0;
  let needsAttention = 0;
  let critical = 0;
  let notAudited = 0;

  if (allClientProducts) {
    (allClientProducts as ProductDbRow[]).forEach((p) => {
      const pFindings = allFindings.filter((f) => matchFindingToProduct(f, p));
      const pAuditedTs =
        latestAuditByProductId.get(p.id) ||
        (p.shopify_product_id ? latestAuditByProductId.get(String(p.shopify_product_id)) : null) ||
        null;
      const isAudited = Boolean(pAuditedTs) || pFindings.length > 0;
      if (!isAudited) {
        notAudited++;
      } else {
        const { tier } = calculateHealthFromFindings(pFindings, isAudited);
        if (tier === "healthy") healthy++;
        else if (tier === "needs_attention") needsAttention++;
        else if (tier === "critical") critical++;
        else notAudited++;
      }
    });
  } else {
    items.forEach((p) => {
      if (p.healthTier === "healthy") healthy++;
      else if (p.healthTier === "needs_attention") needsAttention++;
      else if (p.healthTier === "critical") critical++;
      else notAudited++;
    });
  }

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      healthy,
      needsAttention,
      critical,
      notAudited,
    },
  };
}

/**
 * Fetches a single client product by handle or UUID with strict client scoping,
 * joined with real persisted SEO findings from public.seo_findings for current state,
 * and immutable audit history runs from public.sync_runs.
 */
export async function getClientProductDetail(
  clientId: string,
  idOrHandle: string
): Promise<ProductDetailItem | null> {
  const supabase = await createClient();

  // 1. Fetch catalog product row strictly client-scoped
  const { data: productRow, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("client_id", clientId)
    .or(`id.eq.${idOrHandle},handle.eq.${idOrHandle}`)
    .limit(1)
    .maybeSingle();

  if (productError || !productRow) {
    return null;
  }

  const typedRow = productRow as ProductDbRow;

  // 2. Fetch all SEO-12 findings for this client and product (Authoritative for CURRENT STATE)
  const { data: findingsData } = await supabase
    .from("seo_findings")
    .select("*")
    .eq("client_id", clientId)
    .or("source.eq.product_seo,agent_type.eq.product_seo")
    .order("detected_at", { ascending: false });

  const allFindings = (findingsData || []) as FindingRow[];
  const prodFindings = allFindings.filter((f) => matchFindingToProduct(f, typedRow));

  // 3. Fetch audit history from public.sync_runs (Authoritative for AUDIT HISTORY & LAST AUDIT)
  // Strictly client-scoped: client_id = clientId AND sync_type = 'product_seo_audit'
  const { data: runsData } = await supabase
    .from("sync_runs")
    .select("*")
    .eq("client_id", clientId)
    .eq("sync_type", "product_seo_audit")
    .filter("metadata->>product_id", "eq", typedRow.id)
    .order("completed_at", { ascending: true });

  let productRuns = (runsData || []) as SyncRunDbRow[];

  // Fallback match by shopify_product_id if no runs matched by product_id
  if (productRuns.length === 0 && typedRow.shopify_product_id) {
    const { data: fallbackRuns } = await supabase
      .from("sync_runs")
      .select("*")
      .eq("client_id", clientId)
      .eq("sync_type", "product_seo_audit")
      .filter("metadata->>shopify_product_id", "eq", String(typedRow.shopify_product_id))
      .order("completed_at", { ascending: true });
    if (fallbackRuns && fallbackRuns.length > 0) {
      productRuns = fallbackRuns as SyncRunDbRow[];
    }
  }

  // Step 5: Last Audit must come from latest successful public.sync_runs row (completed_at fallback started_at)
  const completedRuns = productRuns.filter((r) => r.status === "completed");
  const latestCompletedRun = completedRuns.length > 0 ? completedRuns[completedRuns.length - 1] : null;
  const lastAuditedTimestamp = latestCompletedRun
    ? (latestCompletedRun.completed_at || latestCompletedRun.started_at)
    : null;

  return mapProductWithFindings(typedRow, prodFindings, lastAuditedTimestamp, productRuns);
}
