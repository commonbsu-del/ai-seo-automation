import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientTasks, createTask, updateTaskStatus, type TaskFilterOptions } from "@/lib/data/tasks";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/tasks
 * Reads client-scoped tasks from public.seo_tasks.
 * Pure Supabase read: 0 n8n calls.
 */
export async function GET(request: Request) {
  const requestId = `task_get_${crypto.randomUUID()}`;
  const url = new URL(request.url);
  const clientId = url.searchParams.get("clientId") || url.searchParams.get("client_id");

  if (!clientId) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "missing_client_id",
          message: "clientId query parameter is required.",
        },
      },
      { status: 400 }
    );
  }

  // Authorize user and client isolation
  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const options: TaskFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    priority: url.searchParams.get("priority") || undefined,
    status: url.searchParams.get("status") || undefined,
    type: url.searchParams.get("type") || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "100", 10)),
    sortBy: (url.searchParams.get("sortBy") as TaskFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as TaskFilterOptions["sortOrder"]) || undefined,
  };

  try {
    const result = await getClientTasks(authResult.data.client.id, options);
    return NextResponse.json(
      {
        ok: true,
        request_id: requestId,
        client_id: authResult.data.client.id,
        data: result.data,
        kpis: result.kpis,
        pagination: result.pagination,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch tasks.";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "fetch_failed", message },
      },
      { status: 500 }
    );
  }
}

const createTaskSchema = z.object({
  client_id: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required").max(500, "Title is too long"),
  description: z.string().trim().max(5000).optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW", "critical", "high", "medium", "low"]).default("medium"),
  task_type: z.string().trim().max(100).optional().default("seo_task"),
  entity_label: z.string().trim().max(255).optional(),
  due_date: z.string().trim().optional(),
  source_agent: z.string().trim().max(100).optional().default("Manual"),
  opportunity_id: z.string().uuid().optional(),
  source_opportunity_type: z.string().trim().max(100).optional(),
  finding_id: z.string().uuid().optional(),
});

/**
 * POST /api/seo/tasks
 * Creates a new task in public.seo_tasks and logs to public.seo_task_history.
 * 0 n8n calls.
 */
export async function POST(request: Request) {
  const requestId = `task_req_${crypto.randomUUID()}`;

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "invalid_request", message: "Invalid JSON request body." },
      },
      { status: 400 }
    );
  }

  const clientId = (body?.client_id || body?.clientId) as string;
  if (!body.client_id && body.clientId) body.client_id = body.clientId;

  // Enforce server-side user identity and client authorization
  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_request",
          message: parsed.error.issues[0]?.message || "Invalid task parameters.",
        },
      },
      { status: 400 }
    );
  }

  const result = await createTask(authResult.data.client.id, {
    client_id: authResult.data.client.id,
    title: parsed.data.title,
    description: parsed.data.description,
    priority: parsed.data.priority,
    task_type: parsed.data.task_type,
    entity_label: parsed.data.entity_label,
    due_date: parsed.data.due_date,
    source_agent: parsed.data.source_agent,
    opportunity_id: parsed.data.opportunity_id,
    source_opportunity_type: parsed.data.source_opportunity_type,
    finding_id: parsed.data.finding_id,
    assigned_by: authResult.data.userId,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "insert_failed", message: result.error || "Failed to create SEO task." },
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: requestId,
      data: result.data,
    },
    { status: 201 }
  );
}

const patchTaskSchema = z.object({
  client_id: z.string().uuid(),
  task_id: z.string().uuid(),
  status: z.enum(["open", "in_progress", "awaiting_approval", "completed", "cancelled"]),
  notes: z.string().trim().max(2000).optional(),
});

/**
 * PATCH /api/seo/tasks
 * Updates status of a task in public.seo_tasks and logs to public.seo_task_history.
 * 0 n8n calls.
 */
export async function PATCH(request: Request) {
  const requestId = `task_patch_${crypto.randomUUID()}`;

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "invalid_request", message: "Invalid JSON request body." },
      },
      { status: 400 }
    );
  }

  const clientId = (body?.client_id || body?.clientId) as string;
  if (!body.client_id && body.clientId) body.client_id = body.clientId;

  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = patchTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_request",
          message: parsed.error.issues[0]?.message || "Invalid patch parameters.",
        },
      },
      { status: 400 }
    );
  }

  const result = await updateTaskStatus(
    authResult.data.client.id,
    parsed.data.task_id,
    parsed.data.status,
    parsed.data.notes,
    authResult.data.userId
  );

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "update_failed", message: result.error || "Failed to update task." },
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: requestId,
      data: result.data,
    },
    { status: 200 }
  );
}
