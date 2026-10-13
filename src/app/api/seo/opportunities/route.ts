import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientOpportunities, updateOpportunityStatus, type OpportunityFilterOptions } from "@/lib/data/opportunities";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/opportunities
 * Pure Supabase read: queries client-scoped opportunities from public.seo_opportunities.
 * 0 n8n calls, 0 Gateway calls.
 */
export async function GET(request: Request) {
  const requestId = `opp_get_${crypto.randomUUID()}`;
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

  const options: OpportunityFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    priority: url.searchParams.get("priority") || undefined,
    type: url.searchParams.get("type") || undefined,
    status: url.searchParams.get("status") || undefined,
    agent: url.searchParams.get("agent") || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "100", 10)),
    sortBy: (url.searchParams.get("sortBy") as OpportunityFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as OpportunityFilterOptions["sortOrder"]) || undefined,
  };

  try {
    const result = await getClientOpportunities(authResult.data.client.id, options);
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
    const message = err instanceof Error ? err.message : "Failed to fetch opportunities.";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "fetch_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}

const patchSchema = z.object({
  client_id: z.string().uuid(),
  opportunity_id: z.string().uuid(),
  status: z.enum(["new", "reviewed", "accepted", "dismissed", "converted_to_task"]),
});

/**
 * PATCH /api/seo/opportunities
 * Updates status of an opportunity in public.seo_opportunities.
 * 0 n8n calls.
 */
export async function PATCH(request: Request) {
  const requestId = `opp_patch_${crypto.randomUUID()}`;

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "invalid_json", message: "Invalid JSON request body." },
      },
      { status: 400 }
    );
  }

  const clientId = (body?.client_id || body?.clientId) as string;
  if (!body.client_id && body.clientId) body.client_id = body.clientId;
  if (!body.opportunity_id && body.opportunityId) body.opportunity_id = body.opportunityId;

  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "validation_error",
          message: parsed.error.issues[0]?.message || "Invalid update payload.",
        },
      },
      { status: 400 }
    );
  }

  const result = await updateOpportunityStatus(
    authResult.data.client.id,
    parsed.data.opportunity_id,
    parsed.data.status
  );

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "update_failed", message: result.error || "Failed to update opportunity." },
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: requestId,
      data: { id: parsed.data.opportunity_id, status: parsed.data.status },
    },
    { status: 200 }
  );
}
