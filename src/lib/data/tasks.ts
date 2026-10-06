import { createClient } from "@/lib/supabase/server";
import type { TaskItem, TaskPriority, TaskStatus, TaskType, TaskEntityType, TaskSource } from "@/data/mock-tasks";
import { normalizePagination, buildPaginationMeta, formatDisplayDate, type PaginationParams, type QueryResult } from "./shared";

export interface TaskFilterOptions extends PaginationParams {
  search?: string;
  priority?: string;
  status?: string;
  type?: string;
  sortBy?: "due_date" | "priority_score" | "created_at";
  sortOrder?: "asc" | "desc";
}

function mapTaskPriority(p?: string | null): TaskPriority {
  const norm = (p || "").toLowerCase();
  if (norm === "critical") return "Critical";
  if (norm === "high") return "High";
  if (norm === "low") return "Low";
  return "Medium";
}

function mapTaskStatus(s?: string | null): TaskStatus {
  const norm = (s || "").toLowerCase();
  if (norm === "completed" || norm === "done") return "Completed";
  if (norm === "in_progress" || norm === "active") return "In Progress";
  if (norm === "blocked" || norm === "awaiting_approval") return "Blocked";
  if (norm === "cancelled") return "Cancelled";
  return "To Do";
}

function mapTaskType(t?: string | null): TaskType {
  const norm = (t || "").toLowerCase();
  if (norm.includes("keyword")) return "Keyword";
  if (norm.includes("content")) return "Content";
  if (norm.includes("product")) return "Product SEO";
  if (norm.includes("internal_link") || norm.includes("link")) return "Internal Linking";
  if (norm.includes("competitor")) return "Competitor";
  if (norm.includes("ranking") || norm.includes("rank")) return "Ranking";
  if (norm.includes("tech")) return "Technical";
  if (norm.includes("report")) return "Reporting";
  return "Other";
}

/**
 * Fetches client-scoped SEO tasks from public.seo_tasks with search, filtering, and pagination.
 */
export async function getClientTasks(
  clientId: string,
  options?: TaskFilterOptions
): Promise<QueryResult<TaskItem> & { kpis: { total: number; completed: number; inProgress: number; critical: number } }> {
  const supabase = await createClient();
  const { page, pageSize, offset, limit } = normalizePagination(options);

  let query = supabase
    .from("seo_tasks")
    .select("*", { count: "exact" })
    .eq("client_id", clientId);

  // Search by title or description
  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim()}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term}`);
  }

  // Priority filter
  if (options?.priority && options.priority !== "all") {
    query = query.eq("priority", options.priority.toLowerCase());
  }

  // Status filter
  if (options?.status && options.status !== "all") {
    query = query.eq("status", options.status.toLowerCase());
  }

  // Task type filter
  if (options?.type && options.type !== "all") {
    query = query.eq("task_type", options.type.toLowerCase());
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
      kpis: { total: 0, completed: 0, inProgress: 0, critical: 0 },
    };
  }

  const total = count || 0;
  const items: TaskItem[] = data.map((row) => {
    const priority = mapTaskPriority(row.priority);
    const status = mapTaskStatus(row.status);
    const type = mapTaskType(row.task_type);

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
      assigneeType: "Agent",
      type,
      entityType: "Product",
      entityLabel: row.entity_label || "Workspace Entity",
      source: "SEO Manager",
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
  items.forEach((item) => {
    if (item.status === "Completed") completed++;
    if (item.status === "In Progress") inProgress++;
    if (item.priority === "Critical") critical++;
  });

  return {
    data: items,
    pagination: buildPaginationMeta(total, page, pageSize),
    kpis: {
      total,
      completed,
      inProgress,
      critical,
    },
  };
}
