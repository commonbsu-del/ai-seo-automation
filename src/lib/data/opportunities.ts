import { createClient } from "@/lib/supabase/server";
import type {
  OpportunityItem,
  OpportunityPriority,
  OpportunityType,
  OpportunityEntityType,
  OpportunitySourceAgent,
  OpportunityStatus,
} from "@/data/mock-opportunities";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface OpportunityFilterOptions extends PaginationParams {
  search?: string;
  priority?: string;
  type?: string;
  status?: string;
  sortBy?: "priority_score" | "confidence" | "created_at";
  sortOrder?: "asc" | "desc";
}

function mapPriority(p?: string | null): OpportunityPriority {
  const norm = (p || "").toLowerCase();
  if (norm === "critical") return "Critical";
  if (norm === "high") return "High";
  if (norm === "low") return "Low";
  return "Medium";
}

function mapOpportunityType(t?: string | null, f?: string | null): OpportunityType {
  const norm = `${t || ""} ${f || ""}`.toLowerCase();
  if (norm.includes("keyword")) return "Keyword";
  if (norm.includes("content")) return "Content";
  if (norm.includes("product")) return "Product SEO";
  if (norm.includes("link")) return "Internal Linking";
  if (norm.includes("competitor") || norm.includes("gap")) return "Competitor Gap";
  if (norm.includes("ranking") || norm.includes("rank")) return "Ranking";
  return "Technical";
}

function mapAgent(a?: string | null): OpportunitySourceAgent {
  const norm = (a || "").toLowerCase();
  if (norm.includes("rank")) return "Rank Checker";
  if (norm.includes("product")) return "Product SEO";
  if (norm.includes("competitor")) return "Competitor Intelligence";
  if (norm.includes("tech")) return "Technical SEO";
  if (norm.includes("content")) return "Content Intelligence";
  return "Keyword Intelligence";
}

/**
 * Fetches client-scoped SEO opportunities from public.seo_findings
 */
export async function getClientOpportunities(
  clientId: string,
  options?: OpportunityFilterOptions
): Promise<QueryResult<OpportunityItem> & { kpis: { total: number; critical: number; high: number; newOpps: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_findings")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term},entity_label.ilike.${term}`);
  }

  if (options?.priority && options.priority !== "all") {
    query = query.eq("priority", options.priority.toLowerCase());
  }

  const sortCol = options?.sortBy || "created_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, critical: 0, high: 0, newOpps: 0 },
    };
  }

  const total = count || 0;
  const items: OpportunityItem[] = data.map((row) => {
    const priority = mapPriority(row.priority);
    const type = mapOpportunityType(row.opportunity_type, row.finding_type);
    const sourceAgent = mapAgent(row.agent_type);

    return {
      id: row.id,
      title: row.title,
      subtitle: row.description ? String(row.description).slice(0, 120) : undefined,
      priority,
      type,
      entityType: (row.entity_type === "collection" ? "Collection" : "Product") as OpportunityEntityType,
      entityLabel: row.entity_label || "Catalog Entity",
      potential: row.recommendation ? String(row.recommendation).slice(0, 60) : "High Organic Impact",
      sourceAgent,
      status: "New" as OpportunityStatus,
      updatedAt: formatDisplayDate(row.updated_at),
      createdAt: formatDisplayDate(row.created_at),
    };
  });

  let critical = 0;
  let high = 0;
  items.forEach((item) => {
    if (item.priority === "Critical") critical++;
    if (item.priority === "High") high++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      critical,
      high,
      newOpps: items.length,
    },
  };
}
