import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import {
  getClientApprovals,
  approveApproval,
  rejectApproval,
  editApproval,
  type ApprovalFilterOptions,
} from "@/lib/data/approvals";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/approvals
 * Reads client-scoped approvals from public.seo_approvals.
 * Pure Supabase read: 0 n8n calls, 0 implementation calls.
 */
export async function GET(request: Request) {
  const requestId = `appr_get_${crypto.randomUUID()}`;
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

  const options: ApprovalFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    status: url.searchParams.get("status") || undefined,
    priority: url.searchParams.get("priority") || undefined,
    changeType: url.searchParams.get("changeType") || undefined,
    source: url.searchParams.get("source") || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "100", 10)),
    sortBy: (url.searchParams.get("sortBy") as ApprovalFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as ApprovalFilterOptions["sortOrder"]) || undefined,
  };

  try {
    const result = await getClientApprovals(authResult.data.client.id, options);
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
    const message = err instanceof Error ? err.message : "Failed to fetch approvals.";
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

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve"),
    client_id: z.string().uuid(),
    approval_id: z.string().uuid(),
    notes: z.string().trim().max(2000).optional(),
  }),
  z.object({
    action: z.literal("reject"),
    client_id: z.string().uuid(),
    approval_id: z.string().uuid(),
    reason: z.string().trim().min(1, "Rejection reason is required").max(500),
    notes: z.string().trim().max(2000).optional(),
  }),
  z.object({
    action: z.literal("edit"),
    client_id: z.string().uuid(),
    approval_id: z.string().uuid(),
    edited_value: z.string().trim().min(1, "Edited value is required").max(10000),
    notes: z.string().trim().max(2000).optional(),
    and_approve: z.boolean().optional(),
  }),
]);

/**
 * POST /api/seo/approvals
 * Executes approval actions (Approve, Reject, Edit) directly into public.seo_approvals.
 * CRITICAL RULE: APPROVED DOES NOT MEAN IMPLEMENTED.
 * 0 n8n calls, 0 implementation calls.
 */
export async function POST(request: Request) {
  const requestId = `appr_action_${crypto.randomUUID()}`;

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
  if (!body.approval_id && body.approvalId) body.approval_id = body.approvalId;

  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "validation_error",
          message: parsed.error.issues[0]?.message || "Invalid approval action payload.",
        },
      },
      { status: 400 }
    );
  }

  const verifiedClientId = authResult.data.client.id;
  const reviewerUserId = authResult.data.userId;

  let result: { ok: boolean; data?: unknown; error?: string };

  switch (parsed.data.action) {
    case "approve":
      result = await approveApproval(
        verifiedClientId,
        parsed.data.approval_id,
        reviewerUserId,
        parsed.data.notes
      );
      break;

    case "reject":
      result = await rejectApproval(
        verifiedClientId,
        parsed.data.approval_id,
        reviewerUserId,
        parsed.data.reason,
        parsed.data.notes
      );
      break;

    case "edit":
      result = await editApproval(
        verifiedClientId,
        parsed.data.approval_id,
        reviewerUserId,
        parsed.data.edited_value,
        parsed.data.notes,
        parsed.data.and_approve
      );
      break;
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "action_failed", message: result.error || "Failed to process approval action." },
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
