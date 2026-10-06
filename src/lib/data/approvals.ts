import { createClient } from "@/lib/supabase/server";
import type { ApprovalItem, ApprovalPriority, ApprovalStatus, ApprovalChangeType, ApprovalEntityType } from "@/data/mock-approvals";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface ApprovalFilterOptions extends PaginationParams {
  search?: string;
  status?: string;
  priority?: string;
  changeType?: string;
  sortBy?: "requested_at" | "created_at" | "status";
  sortOrder?: "asc" | "desc";
}

function mapApprovalPriority(p?: string | null): ApprovalPriority {
  const norm = (p || "").toLowerCase();
  if (norm === "critical") return "Critical";
  if (norm === "high") return "High";
  if (norm === "low") return "Low";
  return "Medium";
}

function mapApprovalStatus(s?: string | null): ApprovalStatus {
  const norm = (s || "").toLowerCase();
  if (norm === "approved") return "Approved";
  if (norm === "rejected") return "Rejected";
  if (norm === "edited") return "Edited";
  return "Pending";
}

function mapChangeType(field?: string | null, type?: string | null): ApprovalChangeType {
  const norm = `${field || ""} ${type || ""}`.toLowerCase();
  if (norm.includes("title")) return "SEO Title";
  if (norm.includes("description") || norm.includes("meta")) return "Meta Description";
  if (norm.includes("alt") || norm.includes("image")) return "Image ALT Text";
  if (norm.includes("link")) return "Internal Link";
  if (norm.includes("canonical")) return "Canonical";
  if (norm.includes("schema")) return "Schema";
  if (norm.includes("redirect")) return "Redirect";
  if (norm.includes("tech")) return "Technical SEO";
  return "Product Content";
}

/**
 * Fetches client-scoped SEO approvals from public.seo_approvals
 */
export async function getClientApprovals(
  clientId: string,
  options?: ApprovalFilterOptions
): Promise<QueryResult<ApprovalItem> & { kpis: { total: number; pending: number; approved: number; rejected: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_approvals")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`field_name.ilike.${term},change_reason.ilike.${term},new_value.ilike.${term}`);
  }

  if (options?.status && options.status !== "all") {
    query = query.eq("status", options.status.toLowerCase());
  }

  const sortCol = options?.sortBy || "requested_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, pending: 0, approved: 0, rejected: 0 },
    };
  }

  const total = count || 0;
  const items: ApprovalItem[] = data.map((row) => {
    const priority = mapApprovalPriority(row.risk_level);
    const status = mapApprovalStatus(row.status);
    const changeType = mapChangeType(row.field_name, row.approval_type);

    let parsedEvidence: { label: string; value: string }[] = [];
    if (row.evidence && typeof row.evidence === "object") {
      parsedEvidence = Object.entries(row.evidence).map(([label, value]) => ({
        label,
        value: typeof value === "object" ? JSON.stringify(value) : String(value),
      }));
    }

    return {
      id: row.id,
      title: `${changeType} Optimization for ${row.field_name || "Page"}`,
      changeType,
      priority,
      status,
      entityType: (row.entity_type === "collection" ? "Collection" : "Product") as ApprovalEntityType,
      entityLabel: row.field_name || "Catalog Product",
      requestedBy: row.requested_by_agent || "Content Agent",
      requestedAt: formatDisplayDate(row.requested_at || row.created_at),
      currentValue: row.old_value || "(Empty / None)",
      recommendedValue: row.new_value || "(No value proposed)",
      whyThisChange: row.change_reason || "Identified as an SEO optimization opportunity.",
      evidence: parsedEvidence.length > 0 ? parsedEvidence : [
        { label: "Confidence", value: row.confidence ? `${Math.round(Number(row.confidence) * 100)}%` : "High" },
        { label: "Risk Level", value: row.risk_level || "Low" },
      ],
      approvedBy: row.reviewed_by || undefined,
      approvedAt: row.reviewed_at ? formatDisplayDate(row.reviewed_at) : undefined,
    };
  });

  let pending = 0;
  let approved = 0;
  let rejected = 0;
  items.forEach((item) => {
    if (item.status === "Pending") pending++;
    if (item.status === "Approved") approved++;
    if (item.status === "Rejected") rejected++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: { total, pending, approved, rejected },
  };
}
