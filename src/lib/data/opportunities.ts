import { createClient } from "@/lib/supabase/server";
import type {
  OpportunityItem,
  OpportunityPriority,
  OpportunityType,
  OpportunityEntityType,
  OpportunitySourceAgent,
  OpportunityStatus,
  OpportunityDetailData,
} from "@/data/mock-opportunities";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface OpportunityFilterOptions extends PaginationParams {
  search?: string;
  priority?: string;
  type?: string;
  status?: string;
  agent?: string;
  sortBy?: "priority" | "confidence" | "created_at";
  sortOrder?: "asc" | "desc";
}

function mapPriority(p?: string | null): OpportunityPriority {
  const norm = (p || "").toLowerCase();
  if (norm === "critical") return "Critical";
  if (norm === "high") return "High";
  if (norm === "low") return "Low";
  return "Medium";
}

function mapOpportunityType(t?: string | null, d?: string | null): OpportunityType {
  const norm = `${t || ""} ${d || ""}`.toLowerCase();
  if (norm.includes("keyword") || norm.includes("page_opportunity")) return "Keyword";
  if (norm.includes("content")) return "Content";
  if (norm.includes("product")) return "Product SEO";
  if (norm.includes("link")) return "Internal Linking";
  if (norm.includes("competitor") || norm.includes("gap")) return "Competitor Gap";
  if (norm.includes("ranking") || norm.includes("rank")) return "Ranking";
  return "Technical";
}

function mapAgent(a?: string | null): OpportunitySourceAgent {
  const norm = (a || "").toLowerCase();
  if (norm.includes("seo-10") || norm.includes("keyword")) return "Keyword Intelligence";
  if (norm.includes("seo-11") || norm.includes("content")) return "Content Intelligence";
  if (norm.includes("seo-12") || norm.includes("product")) return "Product SEO";
  if (norm.includes("seo-13") || norm.includes("competitor")) return "Competitor Intelligence";
  if (norm.includes("seo-00") || norm.includes("manager")) return "SEO Manager";
  if (norm.includes("rank")) return "Rank Checker";
  if (norm.includes("tech")) return "Technical SEO";
  return "Keyword Intelligence";
}

function mapStatus(s?: string | null): OpportunityStatus {
  const norm = (s || "").toLowerCase();
  if (norm === "reviewed") return "Reviewed";
  if (norm === "accepted" || norm === "planned") return "Planned";
  if (norm === "converted_to_task" || norm === "task created") return "Task Created";
  if (norm === "in_progress") return "In Progress";
  if (norm === "completed") return "Completed";
  if (norm === "dismissed") return "Dismissed";
  return "New";
}

/**
 * Fetches client-scoped SEO opportunities from public.seo_opportunities.
 * Pure Supabase read: 0 n8n calls, 0 Gateway calls.
 */
export async function getClientOpportunities(
  clientId: string,
  options?: OpportunityFilterOptions
): Promise<QueryResult<OpportunityItem> & { kpis: { total: number; critical: number; high: number; newOpps: number; completed: number; open: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_opportunities")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term},keyword.ilike.${term},url.ilike.${term}`);
  }

  if (options?.priority && options.priority !== "all") {
    query = query.eq("priority", options.priority.toLowerCase());
  }

  if (options?.status && options.status !== "all") {
    const statusMap: Record<string, string> = {
      new: "new",
      reviewed: "reviewed",
      planned: "accepted",
      "task created": "converted_to_task",
      completed: "converted_to_task",
      dismissed: "dismissed",
    };
    const mapped = statusMap[options.status.toLowerCase()] || options.status.toLowerCase();
    query = query.eq("status", mapped);
  }

  if (options?.type && options.type !== "all") {
    query = query.ilike("opportunity_type", `%${options.type.toLowerCase()}%`);
  }

  if (options?.agent && options.agent !== "all") {
    query = query.ilike("source_agent", `%${options.agent.toLowerCase()}%`);
  }

  const sortCol = options?.sortBy === "confidence" ? "confidence" : options?.sortBy === "priority" ? "priority" : "created_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, critical: 0, high: 0, newOpps: 0, completed: 0, open: 0 },
    };
  }

  const total = count || 0;
  const items: OpportunityItem[] = data.map((row) => {
    const priority = mapPriority(row.priority);
    const type = mapOpportunityType(row.opportunity_type, row.description);
    const sourceAgent = mapAgent(row.source_agent);
    const status = mapStatus(row.status);

    const ev = (row.evidence && typeof row.evidence === "object" && !Array.isArray(row.evidence))
      ? (row.evidence as Record<string, unknown>)
      : {};

    const potentialDesc = ev.search_volume
      ? `${Number(ev.search_volume).toLocaleString()} search demand`
      : row.impact
      ? `${row.impact.toUpperCase()} Organic Impact`
      : "High Organic Impact";

    return {
      id: row.id,
      title: row.title,
      subtitle: row.description ? String(row.description).slice(0, 140) : undefined,
      priority,
      type,
      entityType: (row.product_id ? "Product" : "Collection") as OpportunityEntityType,
      entityLabel: row.keyword || (row.url ? new URL(row.url, "https://placeholder.internal").pathname : "Target Page"),
      entityUrl: row.url || undefined,
      potential: potentialDesc,
      sourceAgent,
      status,
      updatedAt: formatDisplayDate(row.updated_at),
      createdAt: formatDisplayDate(row.created_at),
      completedAt: row.status === "converted_to_task" ? formatDisplayDate(row.updated_at) : undefined,
    };
  });

  // Calculate KPIs
  let critical = 0;
  let high = 0;
  let newOpps = 0;
  let completed = 0;
  items.forEach((item) => {
    if (item.priority === "Critical") critical++;
    if (item.priority === "High") high++;
    if (item.status === "New") newOpps++;
    if (item.status === "Completed" || item.status === "Task Created") completed++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      critical,
      high,
      newOpps,
      completed,
      open: total - completed,
    },
  };
}

/**
 * Retrieves full details for a single client-scoped opportunity.
 */
export async function getOpportunityDetail(
  clientId: string,
  id: string
): Promise<OpportunityDetailData | null> {
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("seo_opportunities")
    .select("*")
    .eq("client_id", clientId)
    .eq("id", id)
    .maybeSingle();

  if (error || !row) return null;

  const priority = mapPriority(row.priority);
  const type = mapOpportunityType(row.opportunity_type, row.description);
  const sourceAgent = mapAgent(row.source_agent);
  const status = mapStatus(row.status);

  const ev = (row.evidence && typeof row.evidence === "object" && !Array.isArray(row.evidence))
    ? (row.evidence as Record<string, unknown>)
    : {};

  const oppItem: OpportunityItem = {
    id: row.id,
    title: row.title,
    subtitle: row.description || undefined,
    priority,
    type,
    entityType: (row.product_id ? "Product" : "Collection") as OpportunityEntityType,
    entityLabel: row.keyword || (row.url ? new URL(row.url, "https://placeholder.internal").pathname : "Target Page"),
    entityUrl: row.url || undefined,
    potential: ev.search_volume
      ? `${Number(ev.search_volume).toLocaleString()} search demand`
      : "High Organic Impact",
    sourceAgent,
    status,
    updatedAt: formatDisplayDate(row.updated_at),
    createdAt: formatDisplayDate(row.created_at),
  };

  const focusPoints = [
    `Target keyword: ${row.keyword || "Catalog cluster"}`,
    `Opportunity model: ${row.opportunity_type}`,
    `Source: ${row.source_agent || "Automated SEO pipeline"}`,
  ];

  if (row.url) {
    focusPoints.push(`Target URL: ${row.url}`);
  }

  const evidenceItems: { label: string; value: string }[] = [];
  if (ev.search_volume) {
    evidenceItems.push({ label: "Monthly Search Volume", value: String(ev.search_volume) });
  }
  if (ev.current_position) {
    evidenceItems.push({ label: "Current Position", value: `Pos #${ev.current_position}` });
  }
  if (ev.gsc_impressions) {
    evidenceItems.push({ label: "GSC Impressions (28d)", value: String(ev.gsc_impressions) });
  }
  if (row.confidence) {
    evidenceItems.push({ label: "Confidence", value: `${Math.round(Number(row.confidence) * 100)}%` });
  }

  return {
    opportunity: oppItem,
    whyItExists: row.description || "Identified by automated SEO analysis.",
    recommendation: {
      summary: `Execute targeted optimizations for ${oppItem.entityLabel} to improve search visibility and capture intent.`,
      focusPoints,
      suggestedTaskTitle: `Optimize ${oppItem.entityLabel} for ${row.keyword || oppItem.title}`,
      suggestedTaskDescription: row.description || "Implement on-page SEO improvements.",
    },
    metrics: [
      { label: "Search Demand", value: ev.search_volume ? String(ev.search_volume) : "Medium" },
      { label: "Priority Score", value: priority },
      { label: "Confidence", value: row.confidence ? `${Math.round(Number(row.confidence) * 100)}%` : "85%" },
    ],
    evidence: [
      {
        category: "Ranking Evidence",
        title: "Search & Visibility Metrics",
        description: "Observed performance data from Search Console and SERP providers.",
        items: evidenceItems.length > 0 ? evidenceItems : [{ label: "Signal", value: "Verified SERP demand" }],
      },
    ],
    relatedKeywords: row.keyword
      ? [{ keyword: row.keyword, volume: Number(ev.search_volume) || 1000, difficulty: 25, currentPosition: (typeof ev.current_position === "number" ? ev.current_position : null), intent: "Transactional" }]
      : [],
    relatedFindings: [],
  };
}

/**
 * Updates status of an opportunity in public.seo_opportunities.
 */
export async function updateOpportunityStatus(
  clientId: string,
  id: string,
  status: "new" | "reviewed" | "accepted" | "dismissed" | "converted_to_task"
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("seo_opportunities")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("client_id", clientId)
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
