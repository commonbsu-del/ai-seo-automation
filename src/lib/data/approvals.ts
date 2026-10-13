import { createClient } from "@/lib/supabase/server";
import type { ApprovalItem, ApprovalPriority, ApprovalStatus, ApprovalChangeType, ApprovalEntityType } from "@/data/mock-approvals";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface ApprovalFilterOptions extends PaginationParams {
  search?: string;
  status?: string;
  priority?: string;
  changeType?: string;
  source?: string;
  sortBy?: "requested_at" | "created_at" | "status";
  sortOrder?: "asc" | "desc";
}

export function mapApprovalPriority(p?: string | null): ApprovalPriority {
  const norm = (p || "").toLowerCase();
  if (norm === "critical") return "Critical";
  if (norm === "high") return "High";
  if (norm === "low") return "Low";
  return "Medium";
}

export function mapApprovalStatus(s?: string | null): ApprovalStatus {
  const norm = (s || "").toLowerCase();
  if (norm === "approved") return "Approved";
  if (norm === "rejected") return "Rejected";
  if (norm === "changes_requested" || norm === "edited") return "Edited";
  return "Pending";
}

export function mapChangeType(field?: string | null, type?: string | null): ApprovalChangeType {
  const norm = `${field || ""} ${type || ""}`.toLowerCase();
  if (norm.includes("title")) return "SEO Title";
  if (norm.includes("description") || norm.includes("meta")) return "Meta Description";
  if (norm.includes("alt") || norm.includes("image")) return "Image ALT Text";
  if (norm.includes("link")) return "Internal Link";
  if (norm.includes("canonical")) return "Canonical";
  if (norm.includes("schema")) return "Schema";
  if (norm.includes("redirect")) return "Redirect";
  if (norm.includes("tech")) return "Technical SEO";
  if (norm.includes("keyword")) return "Keyword Target";
  return "Product Content";
}

/**
 * Fetches client-scoped SEO approvals from public.seo_approvals.
 * Pure Supabase read: 0 n8n calls, 0 implementation calls.
 */
export async function getClientApprovals(
  clientId: string,
  options?: ApprovalFilterOptions
): Promise<QueryResult<ApprovalItem> & { kpis: { total: number; pending: number; approved: number; rejected: number; edited: number; criticalPending: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_approvals")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`field_name.ilike.${term},change_reason.ilike.${term},new_value.ilike.${term},old_value.ilike.${term}`);
  }

  if (options?.status && options.status !== "all") {
    const statusMap: Record<string, string> = {
      pending: "pending",
      approved: "approved",
      rejected: "rejected",
      edited: "changes_requested",
      "changes requested": "changes_requested",
    };
    const mapped = statusMap[options.status.toLowerCase()] || options.status.toLowerCase();
    query = query.eq("status", mapped);
  }

  if (options?.priority && options.priority !== "all") {
    query = query.eq("risk_level", options.priority.toLowerCase());
  }

  if (options?.source && options.source !== "all") {
    query = query.ilike("requested_by_agent", `%${options.source.toLowerCase()}%`);
  }

  const sortCol = options?.sortBy || "requested_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, pending: 0, approved: 0, rejected: 0, edited: 0, criticalPending: 0 },
    };
  }

  const total = count || 0;
  const items: ApprovalItem[] = data.map((row) => {
    const priority = mapApprovalPriority(row.risk_level);
    const status = mapApprovalStatus(row.status);
    const changeType = mapChangeType(row.field_name, row.approval_type);

    let parsedEvidence: { label: string; value: string }[] = [];
    if (row.evidence && typeof row.evidence === "object") {
      parsedEvidence = Object.entries(row.evidence)
        .filter(([, v]) => typeof v === "string" || typeof v === "number")
        .map(([label, value]) => ({
          label,
          value: String(value),
        }));
    }

    return {
      id: row.id,
      title: `${changeType} Optimization for ${row.field_name || "Page"}`,
      changeType,
      priority,
      status,
      entityType: (row.entity_type === "collection" ? "Collection" : "Product") as ApprovalEntityType,
      entityLabel: row.field_name || "Catalog Entity",
      requestedBy: row.requested_by_agent || "SEO Agent",
      requestedAt: formatDisplayDate(row.requested_at || row.created_at),
      currentValue: row.old_value || "(Empty / None)",
      recommendedValue: row.new_value || "(No value proposed)",
      whyThisChange: row.change_reason || "Identified as an SEO optimization opportunity.",
      evidence: parsedEvidence.length > 0 ? parsedEvidence : [
        { label: "Confidence", value: row.confidence ? `${Math.round(Number(row.confidence) * 100)}%` : "High" },
        { label: "Risk Level", value: row.risk_level || "Low" },
      ],
      relatedTaskId: row.task_id || undefined,
      approvedBy: row.status === "approved" && row.reviewed_by ? "Authorized Reviewer" : undefined,
      approvedAt: row.status === "approved" && row.reviewed_at ? formatDisplayDate(row.reviewed_at) : undefined,
      rejectedBy: row.status === "rejected" && row.reviewed_by ? "Authorized Reviewer" : undefined,
      rejectedAt: row.status === "rejected" && row.reviewed_at ? formatDisplayDate(row.reviewed_at) : undefined,
      rejectReason: row.status === "rejected" ? (row.reviewer_notes || "Rejected by reviewer") : undefined,
      rejectNote: row.status === "rejected" ? (row.reviewer_notes || undefined) : undefined,
      editedValue: row.edited_value || undefined,
      editedNote: row.reviewer_notes || undefined,
    };
  });

  let pending = 0;
  let approved = 0;
  let rejected = 0;
  let edited = 0;
  let criticalPending = 0;
  items.forEach((item) => {
    if (item.status === "Pending") {
      pending++;
      if (item.priority === "Critical") criticalPending++;
    }
    if (item.status === "Approved") approved++;
    if (item.status === "Rejected") rejected++;
    if (item.status === "Edited") edited++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: { total, pending, approved, rejected, edited, criticalPending },
  };
}

/**
 * Retrieves single approval item with history from public.seo_approvals and public.seo_approval_history.
 */
export async function getApprovalDetail(
  clientId: string,
  approvalId: string
): Promise<ApprovalItem | null> {
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("seo_approvals")
    .select("*")
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .maybeSingle();

  if (error || !row) return null;

  const priority = mapApprovalPriority(row.risk_level);
  const status = mapApprovalStatus(row.status);
  const changeType = mapChangeType(row.field_name, row.approval_type);

  let parsedEvidence: { label: string; value: string }[] = [];
  if (row.evidence && typeof row.evidence === "object") {
    parsedEvidence = Object.entries(row.evidence)
      .filter(([, v]) => typeof v === "string" || typeof v === "number")
      .map(([label, value]) => ({
        label,
        value: String(value),
      }));
  }

  return {
    id: row.id,
    title: `${changeType} Optimization for ${row.field_name || "Page"}`,
    changeType,
    priority,
    status,
    entityType: (row.entity_type === "collection" ? "Collection" : "Product") as ApprovalEntityType,
    entityLabel: row.field_name || "Catalog Entity",
    requestedBy: row.requested_by_agent || "SEO Agent",
    requestedAt: formatDisplayDate(row.requested_at || row.created_at),
    currentValue: row.old_value || "(Empty / None)",
    recommendedValue: row.new_value || "(No value proposed)",
    whyThisChange: row.change_reason || "Identified as an SEO optimization opportunity.",
    evidence: parsedEvidence.length > 0 ? parsedEvidence : [
      { label: "Confidence", value: row.confidence ? `${Math.round(Number(row.confidence) * 100)}%` : "High" },
      { label: "Risk Level", value: row.risk_level || "Low" },
    ],
    relatedTaskId: row.task_id || undefined,
    approvedBy: row.status === "approved" && row.reviewed_by ? "Authorized Reviewer" : undefined,
    approvedAt: row.status === "approved" && row.reviewed_at ? formatDisplayDate(row.reviewed_at) : undefined,
    rejectedBy: row.status === "rejected" && row.reviewed_by ? "Authorized Reviewer" : undefined,
    rejectedAt: row.status === "rejected" && row.reviewed_at ? formatDisplayDate(row.reviewed_at) : undefined,
    rejectReason: row.status === "rejected" ? (row.reviewer_notes || "Rejected by reviewer") : undefined,
    rejectNote: row.status === "rejected" ? (row.reviewer_notes || undefined) : undefined,
    editedValue: row.edited_value || undefined,
    editedNote: row.reviewer_notes || undefined,
  };
}

/**
 * APPROVE: Persists approval decision into public.seo_approvals and public.seo_approval_history.
 * CRITICAL RULE: APPROVED DOES NOT MEAN IMPLEMENTED.
 * 0 n8n calls, 0 implementation calls, 0 Shopify writes.
 */
export async function approveApproval(
  clientId: string,
  approvalId: string,
  reviewerUserId: string,
  notes?: string
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  const supabase = await createClient();

  const now = new Date().toISOString();

  // Get current row for history tracking
  const { data: existing } = await supabase
    .from("seo_approvals")
    .select("status, task_id")
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .single();

  const { data: updated, error } = await supabase
    .from("seo_approvals")
    .update({
      status: "approved",
      reviewed_by: reviewerUserId,
      reviewed_at: now,
      reviewer_notes: notes || "Approved by reviewer",
      updated_at: now,
    })
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .select("*")
    .single();

  if (error || !updated) {
    return { ok: false, error: error?.message || "Failed to approve record." };
  }

  // Audit event in public.seo_approval_history
  await supabase.from("seo_approval_history").insert({
    approval_id: approvalId,
    task_id: existing?.task_id || updated.task_id,
    client_id: clientId,
    event_type: "status_changed",
    from_status: existing?.status || "pending",
    to_status: "approved",
    actor_user_id: reviewerUserId,
    note: notes || "Change approved for future implementation schedule",
    new_value: { status: "approved", reviewed_at: now },
    source: "web_ui",
  });

  return { ok: true, data: updated };
}

/**
 * REJECT: Persists rejection into public.seo_approvals and public.seo_approval_history.
 * CRITICAL RULE: Record is NOT deleted.
 * 0 n8n calls.
 */
export async function rejectApproval(
  clientId: string,
  approvalId: string,
  reviewerUserId: string,
  reason: string,
  note?: string
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  const supabase = await createClient();

  const now = new Date().toISOString();
  const fullNotes = note ? `${reason}: ${note}` : reason;

  const { data: existing } = await supabase
    .from("seo_approvals")
    .select("status, task_id")
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .single();

  const { data: updated, error } = await supabase
    .from("seo_approvals")
    .update({
      status: "rejected",
      reviewed_by: reviewerUserId,
      reviewed_at: now,
      reviewer_notes: fullNotes,
      updated_at: now,
    })
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .select("*")
    .single();

  if (error || !updated) {
    return { ok: false, error: error?.message || "Failed to reject record." };
  }

  // Audit event in public.seo_approval_history
  await supabase.from("seo_approval_history").insert({
    approval_id: approvalId,
    task_id: existing?.task_id || updated.task_id,
    client_id: clientId,
    event_type: "status_changed",
    from_status: existing?.status || "pending",
    to_status: "rejected",
    actor_user_id: reviewerUserId,
    note: fullNotes,
    new_value: { status: "rejected", reason, reviewed_at: now },
    source: "web_ui",
  });

  return { ok: true, data: updated };
}

/**
 * EDIT: Persists custom values into public.seo_approvals.
 * CRITICAL RULE: Editing does NOT implement.
 * 0 n8n calls.
 */
export async function editApproval(
  clientId: string,
  approvalId: string,
  reviewerUserId: string,
  editedValue: string,
  note?: string,
  andApprove?: boolean
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  const supabase = await createClient();

  const now = new Date().toISOString();
  const newStatus = andApprove ? "approved" : "changes_requested";

  const { data: existing } = await supabase
    .from("seo_approvals")
    .select("status, task_id, approval_version")
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .single();

  const nextVersion = (existing?.approval_version || 1) + 1;

  const updatePayload: {
    edited_value: string;
    reviewer_notes: string;
    status: string;
    approval_version: number;
    updated_at: string;
    reviewed_by?: string;
    reviewed_at?: string;
  } = {
    edited_value: editedValue,
    reviewer_notes: note || (andApprove ? "Edited and approved" : "Draft edit saved"),
    status: newStatus,
    approval_version: nextVersion,
    updated_at: now,
  };

  if (andApprove) {
    updatePayload.reviewed_by = reviewerUserId;
    updatePayload.reviewed_at = now;
  }

  const { data: updated, error } = await supabase
    .from("seo_approvals")
    .update(updatePayload)
    .eq("client_id", clientId)
    .eq("id", approvalId)
    .select("*")
    .single();

  if (error || !updated) {
    return { ok: false, error: error?.message || "Failed to edit approval." };
  }

  // Audit event
  await supabase.from("seo_approval_history").insert({
    approval_id: approvalId,
    task_id: existing?.task_id || updated.task_id,
    client_id: clientId,
    event_type: andApprove ? "status_changed" : "updated",
    from_status: existing?.status || "pending",
    to_status: newStatus,
    actor_user_id: reviewerUserId,
    note: note || (andApprove ? "Edited and approved" : "Proposed edit saved"),
    new_value: { edited_value: editedValue, status: newStatus, version: nextVersion },
    source: "web_ui",
  });

  return { ok: true, data: updated };
}
