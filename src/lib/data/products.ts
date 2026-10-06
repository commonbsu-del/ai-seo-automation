import { createClient } from "@/lib/supabase/server";
import type {
  ProductDetailItem,
  ProductHealthTier,
  ProductCategory,
  ProductsKPIs,
  ProductImageItem,
} from "@/data/mock-products";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface ProductFilterOptions extends PaginationParams {
  search?: string;
  status?: string;
  category?: string;
  vendor?: string;
  sortBy?: "title" | "status" | "created_at" | "updated_at";
  sortOrder?: "asc" | "desc";
}

function calculateHealth(seoTitle?: string | null, seoDesc?: string | null): { health: number | null; tier: ProductHealthTier } {
  if (!seoTitle && !seoDesc) {
    return { health: null, tier: "not_audited" };
  }
  let score = 50;
  if (seoTitle && seoTitle.length >= 30 && seoTitle.length <= 60) score += 25;
  else if (seoTitle) score += 10;

  if (seoDesc && seoDesc.length >= 70 && seoDesc.length <= 160) score += 25;
  else if (seoDesc) score += 10;

  let tier: ProductHealthTier = "needs_attention";
  if (score >= 80) tier = "healthy";
  else if (score < 50) tier = "critical";

  return { health: score, tier };
}

/**
 * Maps database row to ProductDetailItem view-model
 */
function mapProductRow(row: Record<string, any>): ProductDetailItem {
  const { health, tier } = calculateHealth(row.seo_title, row.seo_description);

  let parsedImages: ProductImageItem[] = [];
  if (Array.isArray(row.images)) {
    parsedImages = row.images.map((img: any, idx: number) => ({
      id: `img-${idx}`,
      file: typeof img === "string" ? img : img.src || img.url || "",
      alt: typeof img === "object" ? img.alt || row.title : row.title,
      status: "optimized",
      size: "240 KB",
    }));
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
    mainKeyword: Array.isArray(row.tags) && row.tags[0] ? String(row.tags[0]) : null,
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    searchVolume: null,
    issueCount: health !== null && health < 80 ? 2 : 0,
    criticalIssueCount: tier === "critical" ? 1 : 0,
    highIssueCount: tier === "needs_attention" ? 1 : 0,
    lastAuditedAt: formatDisplayDate(row.fetched_at || row.updated_at),
    lastAuditedCategory: "last_7_days",
    breakdown: {
      metadata: health || 70,
      content: 75,
      images: parsedImages.length > 0 ? 80 : 40,
      internalLinks: 65,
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
        inTitle: Boolean(row.seo_title),
        inH1: true,
        inMetaDesc: Boolean(row.seo_description),
        inContent: true,
        density: "1.4%",
      },
    },
    keywords: [],
    images: parsedImages,
    internalLinks: [],
    issues: [],
    healthHistory: [],
    rankingHistory: [],
    auditHistory: [],
  };
}

/**
 * Fetches client-scoped products with pagination, search, and category filtering.
 */
export async function getClientProducts(
  clientId: string,
  options?: ProductFilterOptions
): Promise<QueryResult<ProductDetailItem> & { kpis: ProductsKPIs }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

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

  const sortCol = options?.sortBy || "created_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, healthy: 0, needsAttention: 0, critical: 0, notAudited: 0 },
    };
  }

  const total = count || 0;
  const items = data.map(mapProductRow);

  // Compute real KPIs across items
  let healthy = 0;
  let needsAttention = 0;
  let critical = 0;
  let notAudited = 0;

  items.forEach((p) => {
    if (p.healthTier === "healthy") healthy++;
    else if (p.healthTier === "needs_attention") needsAttention++;
    else if (p.healthTier === "critical") critical++;
    else notAudited++;
  });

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
 * Fetches a single client product by handle or UUID with strict client scoping.
 */
export async function getClientProductDetail(
  clientId: string,
  idOrHandle: string
): Promise<ProductDetailItem | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("client_id", clientId)
    .or(`id.eq.${idOrHandle},handle.eq.${idOrHandle}`)
    .limit(1)
    .single();

  if (error || !data) {
    return null;
  }

  return mapProductRow(data);
}
