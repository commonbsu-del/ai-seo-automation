import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/types";
import type { TaskItem, TaskPriority, TaskStatus, TaskType, TaskDetailData, TaskActivityItem, TaskNoteItem, TaskSource } from "@/data/mock-tasks";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface TaskFilterOptions extends PaginationParams {
  search?: string;
  priority?: string;
  status?: string;
  type?: string;
  assignee?: string;
  sortBy?: "due_date" | "priority_score" | "created_at";
  sortOrder?: "asc" | "desc";
}

export function mapTaskPriority(p?: string | null): TaskPriority {
  const norm = (p || "").toLowerCase();
  if (norm === "critical") return "Critical";
  if (norm === "high") return "High";
  if (norm === "low") return "Low";
  return "Medium";
}

export function mapTaskStatus(s?: string | null): TaskStatus {
  const norm = (s || "").toLowerCase();
  if (norm === "completed" || norm === "done") return "Completed";
  if (norm === "in_progress" || norm === "active") return "In Progress";
  if (norm === "awaiting_approval") return "Blocked";
  if (norm === "cancelled") return "Cancelled";
  return "To Do";
}

export function mapTaskType(t?: string | null): TaskType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("keyword") || norm.includes("existing_page")) return "Keyword";
  if (norm.includes("content")) return "Content";
  if (norm.includes("product") || norm.includes("metadata")) return "Product SEO";
  if (norm.includes("internal_link") || norm.includes("link")) return "Internal Linking";
  if (norm.includes("competitor")) return "Competitor";
  if (norm.includes("ranking") || norm.includes("rank")) return "Ranking";
  if (norm.includes("tech")) return "Technical";
  if (norm.includes("report")) return "Reporting";
  return "Other";
}

export function mapTaskSource(s?: string | null): TaskSource {
  const norm = (s || "").toLowerCase();
  if (norm.includes("manual")) return "Manual";
  if (norm.includes("opportunity")) return "Opportunity";
  if (norm.includes("product")) return "Product SEO";
  if (norm.includes("keyword")) return "Keyword Intelligence";
  if (norm.includes("rank")) return "Rank Checker";
  if (norm.includes("competitor")) return "Competitor Intelligence";
  if (norm.includes("tech")) return "Technical SEO";
  return "SEO Manager";
}

/**
 * Fetches client-scoped SEO tasks from public.seo_tasks with search, filtering, and pagination.
 * Pure Supabase read: 0 n8n calls.
 */
export async function getClientTasks(
  clientId: string,
  options?: TaskFilterOptions
): Promise<QueryResult<TaskItem> & { kpis: { total: number; completed: number; inProgress: number; critical: number; todo: number; overdue: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_tasks")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  // Search by title or description
  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term},entity_label.ilike.${term}`);
  }

  // Priority filter
  if (options?.priority && options.priority !== "all") {
    query = query.eq("priority", options.priority.toLowerCase());
  }

  // Status filter
  if (options?.status && options.status !== "all") {
    const statusMap: Record<string, string> = {
      "to do": "open",
      todo: "open",
      "in progress": "in_progress",
      blocked: "awaiting_approval",
      completed: "completed",
      cancelled: "cancelled",
    };
    const mapped = statusMap[options.status.toLowerCase()] || options.status.toLowerCase();
    query = query.eq("status", mapped);
  }

  // Task type filter
  if (options?.type && options.type !== "all") {
    query = query.ilike("task_type", `%${options.type.toLowerCase()}%`);
  }

  // Sorting
  const sortCol = options?.sortBy || "created_at";
  const ascending = options?.sortOrder === "asc";
  query = query.order(sortCol, { ascending });

  // Pagination range
  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error || !data) {
    return {
      data: [],
      pagination: buildPaginationMeta(0, page, pageSize),
      kpis: { total: 0, completed: 0, inProgress: 0, critical: 0, todo: 0, overdue: 0 },
    };
  }

  const total = count || 0;
  const items: TaskItem[] = data.map((row) => {
    const priority = mapTaskPriority(row.priority);
    const status = mapTaskStatus(row.status);
    const type = mapTaskType(row.task_type);
    const source = mapTaskSource(row.source_agent);

    let isOverdue = false;
    let dueDateFormatted = "No due date";
    if (row.due_date) {
      dueDateFormatted = formatDisplayDate(row.due_date);
      const due = new Date(row.due_date);
      if (due.getTime() < Date.now() && status !== "Completed" && status !== "Cancelled") {
        isOverdue = true;
      }
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description || "",
      priority,
      status,
      assignee: row.source_agent || "SEO Agent",
      assigneeType: row.assignment_type === "human" ? "User" : "Agent",
      type,
      entityType: "Product",
      entityLabel: row.entity_label || "Workspace Entity",
      source,
      dueDate: dueDateFormatted,
      dueDateRaw: row.due_date || undefined,
      isOverdue,
      createdAt: formatDisplayDate(row.created_at),
      updatedAt: formatDisplayDate(row.updated_at),
      completedAt: row.completed_at ? formatDisplayDate(row.completed_at) : undefined,
    };
  });

  // Calculate real status distribution
  let completed = 0;
  let inProgress = 0;
  let critical = 0;
  let todo = 0;
  let overdue = 0;
  items.forEach((item) => {
    if (item.status === "Completed") completed++;
    if (item.status === "In Progress") inProgress++;
    if (item.status === "To Do") todo++;
    if (item.priority === "Critical") critical++;
    if (item.isOverdue && item.status !== "Completed") overdue++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      completed,
      inProgress,
      critical,
      todo,
      overdue,
    },
  };
}

/**
 * Retrieves full details for a single task including history.
 */
export async function getTaskDetail(
  clientId: string,
  taskId: string
): Promise<TaskDetailData | null> {
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("seo_tasks")
    .select("*")
    .eq("client_id", clientId)
    .eq("id", taskId)
    .maybeSingle();

  if (error || !row) return null;

  // Retrieve actual task history from public.seo_task_history
  const { data: historyRows } = await supabase
    .from("seo_task_history")
    .select("*")
    .eq("client_id", clientId)
    .eq("task_id", taskId)
    .order("created_at", { ascending: false });

  const priority = mapTaskPriority(row.priority);
  const status = mapTaskStatus(row.status);
  const type = mapTaskType(row.task_type);
  const source = mapTaskSource(row.source_agent);

  let isOverdue = false;
  let dueDateFormatted = "No due date";
  if (row.due_date) {
    dueDateFormatted = formatDisplayDate(row.due_date);
    const due = new Date(row.due_date);
    if (due.getTime() < Date.now() && status !== "Completed" && status !== "Cancelled") {
      isOverdue = true;
    }
  }

  const taskItem: TaskItem = {
    id: row.id,
    title: row.title,
    description: row.description || "",
    priority,
    status,
    assignee: row.source_agent || "SEO Agent",
    assigneeType: row.assignment_type === "human" ? "User" : "Agent",
    type,
    entityType: "Product",
    entityLabel: row.entity_label || "Workspace Entity",
    source,
    dueDate: dueDateFormatted,
    dueDateRaw: row.due_date || undefined,
    isOverdue,
    createdAt: formatDisplayDate(row.created_at),
    updatedAt: formatDisplayDate(row.updated_at),
    completedAt: row.completed_at ? formatDisplayDate(row.completed_at) : undefined,
  };

  const activity: TaskActivityItem[] = (historyRows || []).map((h) => ({
    id: h.id,
    timestamp: formatDisplayDate(h.created_at),
    description: h.note || `Event: ${h.event_type}`,
    actor: h.actor_type === "user" ? "User" : (h.source || "SEO Agent"),
  }));

  const notes: TaskNoteItem[] = row.completion_notes
    ? [
        {
          id: `note-${row.id}`,
          author: "Reviewer",
          avatarText: "REV",
          content: row.completion_notes,
          timestamp: formatDisplayDate(row.completed_at || row.updated_at),
        },
      ]
    : [];

  return {
    task: taskItem,
    recommendation: {
      summary: `Execute ${taskItem.title} for ${taskItem.entityLabel}.`,
      focusPoints: [
        `Priority: ${taskItem.priority}`,
        `Type: ${taskItem.type}`,
        `Source: ${taskItem.source}`,
      ],
    },
    activity,
    notes,
  };
}

export interface CreateTaskInput {
  client_id: string;
  title: string;
  description?: string;
  priority?: string;
  task_type?: string;
  entity_label?: string;
  due_date?: string;
  source_agent?: string;
  opportunity_id?: string;
  source_opportunity_type?: string;
  finding_id?: string;
  assigned_by?: string;
}

/**
 * Creates a new task in public.seo_tasks and logs to public.seo_task_history.
 * Supports both manual creation and creation from an opportunity (preserving traceability).
 * 0 n8n calls.
 */
export async function createTask(
  clientId: string,
  input: CreateTaskInput
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  const supabase = await createClient();

  const normalizedPriority = (input.priority || "medium").toLowerCase();
  const validPriorities = ["critical", "high", "medium", "low"];
  const finalPriority = validPriorities.includes(normalizedPriority) ? normalizedPriority : "medium";

  const metadata: Record<string, unknown> = {};
  if (input.opportunity_id) {
    metadata.opportunity_id = input.opportunity_id;
  }
  if (input.source_opportunity_type) {
    metadata.source_opportunity_type = input.source_opportunity_type;
  }

  const { data: insertedTask, error: insertError } = await supabase
    .from("seo_tasks")
    .insert({
      client_id: clientId,
      title: input.title,
      description: input.description || null,
      priority: finalPriority,
      status: "open",
      task_type: input.task_type || "seo_task",
      entity_label: input.entity_label || null,
      source_agent: input.source_agent || "Manual",
      source_opportunity_type: input.source_opportunity_type || null,
      finding_id: input.finding_id || null,
      assigned_by: input.assigned_by || null,
      due_date: input.due_date ? new Date(input.due_date).toISOString().split("T")[0] : null,
      metadata: metadata as Json,
    })
    .select("*")
    .single();

  if (insertError || !insertedTask) {
    return { ok: false, error: insertError?.message || "Failed to create task." };
  }

  // Audit event in public.seo_task_history
  await supabase.from("seo_task_history").insert({
    task_id: insertedTask.id,
    client_id: clientId,
    event_type: "created",
    actor_type: input.assigned_by ? "user" : "system",
    actor_user_id: input.assigned_by || null,
    note: input.opportunity_id ? `Task created from opportunity ${input.opportunity_id}` : "Manual task created",
    new_value: { title: insertedTask.title, priority: insertedTask.priority, status: insertedTask.status },
    source: "web_ui",
  });

  return { ok: true, data: insertedTask };
}

/**
 * Updates status of a task in public.seo_tasks and logs to public.seo_task_history.
 */
export async function updateTaskStatus(
  clientId: string,
  taskId: string,
  newStatus: "open" | "in_progress" | "awaiting_approval" | "completed" | "cancelled",
  notes?: string,
  actorUserId?: string
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  const supabase = await createClient();

  const updatePayload: {
    status: "open" | "in_progress" | "awaiting_approval" | "completed" | "cancelled";
    updated_at: string;
    completed_at?: string;
    completion_notes?: string;
    cancelled_at?: string;
  } = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  if (newStatus === "completed") {
    updatePayload.completed_at = new Date().toISOString();
    if (notes) updatePayload.completion_notes = notes;
  } else if (newStatus === "cancelled") {
    updatePayload.cancelled_at = new Date().toISOString();
  }

  const { data: updatedTask, error: updateError } = await supabase
    .from("seo_tasks")
    .update(updatePayload)
    .eq("client_id", clientId)
    .eq("id", taskId)
    .select("*")
    .single();

  if (updateError || !updatedTask) {
    return { ok: false, error: updateError?.message || "Failed to update task status." };
  }

  // Log to history
  await supabase.from("seo_task_history").insert({
    task_id: taskId,
    client_id: clientId,
    event_type: newStatus === "completed" ? "completed" : newStatus === "cancelled" ? "cancelled" : "status_changed",
    actor_type: actorUserId ? "user" : "system",
    actor_user_id: actorUserId || null,
    note: notes || `Status updated to ${newStatus}`,
    new_value: { status: newStatus },
    source: "web_ui",
  });

  return { ok: true, data: updatedTask };
}
