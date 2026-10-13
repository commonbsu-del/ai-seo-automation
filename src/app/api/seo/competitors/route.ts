import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import {
  getClientCompetitors,
  getCompetitorDetail,
  addCompetitor,
  type CompetitorFilterOptions,
} from "@/lib/data/competitors";
import { callSeoGateway } from "@/lib/n8n/seo-gateway";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/competitors
 * Strictly reads Supabase. NEVER invokes n8n or triggers external APIs on normal reads.
 * Supports:
 * - list of client competitors with summary intelligence and KPIs
 * - single competitor detail with full keyword rankings, gaps, changes, and website signals
 */
export async function GET(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;
  const url = new URL(request.url);
  const clientId = url.searchParams.get("clientId") || url.searchParams.get("client_id");
  const competitorId = url.searchParams.get("competitorId") || url.searchParams.get("competitor_id") || url.searchParams.get("id");

  if (!clientId) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "missing_client_id",
          message: "clientId parameter is required.",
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

  // If competitorId is requested, return single competitor detail from Supabase
  if (competitorId) {
    try {
      const detail = await getCompetitorDetail(authResult.data.client.id, competitorId);
      if (!detail) {
        return NextResponse.json(
          {
            ok: false,
            request_id: requestId,
            error: {
              code: "competitor_not_found",
              message: "Competitor not found or not accessible.",
            },
          },
          { status: 404 }
        );
      }
      return NextResponse.json(
        {
          ok: true,
          request_id: requestId,
          client_id: authResult.data.client.id,
          data: detail,
        },
        { status: 200 }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load competitor detail";
      return NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "competitor_query_failed",
            message,
          },
        },
        { status: 500 }
      );
    }
  }

  // List competitors with pagination and filters
  const options: CompetitorFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    status: url.searchParams.get("status") || undefined,
    type: url.searchParams.get("type") || undefined,
    sortBy: (url.searchParams.get("sortBy") as CompetitorFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as CompetitorFilterOptions["sortOrder"]) || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(100, parseInt(url.searchParams.get("pageSize") || "20", 10)),
  };

  try {
    const result = await getClientCompetitors(authResult.data.client.id, options);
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
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load competitors";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "competitors_query_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}

const addCompetitorSchema = z.object({
  client_id: z.string().uuid(),
  competitor_name: z.string().trim().min(1).max(255),
  competitor_domain: z.string().trim().min(1).max(255),
  competitor_type: z.enum([
    "Direct Competitor",
    "Marketplace",
    "Brand",
    "Local Competitor",
    "Other",
  ]).optional(),
  analyze_now: z.boolean().optional(),
});

/**
 * POST /api/seo/competitors
 * Adds a new competitor to public.seo_competitors with client scoping and duplicate domain protection.
 * Optionally triggers SEO-13 analyze_competitor immediately.
 */
export async function POST(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;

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

  // Authorize user and client access
  const authResult = await requireSeoClientAccess(body?.client_id, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = addCompetitorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "validation_error",
          message: parsed.error.issues[0]?.message || "Invalid competitor data.",
        },
      },
      { status: 400 }
    );
  }

  // Create competitor in Supabase with duplicate check
  const addResult = await addCompetitor(authResult.data.client.id, {
    name: parsed.data.competitor_name,
    domain: parsed.data.competitor_domain,
    type: parsed.data.competitor_type,
  });

  if (!addResult.success || !addResult.competitor) {
    const status = addResult.isDuplicate ? 409 : 400;
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: addResult.isDuplicate ? "duplicate_competitor" : "add_failed",
          message: addResult.error || "Failed to add competitor.",
        },
      },
      { status }
    );
  }

  // Optionally trigger SEO-13 analysis immediately
  let analysisStatus = "not_requested";
  if (parsed.data.analyze_now !== false) {
    try {
      const gatewayRes = await callSeoGateway({
        action: "analyze_competitor",
        clientId: authResult.data.client.id,
        requestId,
        payload: {
          competitor_domain: addResult.competitor.domain,
          competitor_name: addResult.competitor.name,
          competitor_type: addResult.competitor.type,
        },
      });
      analysisStatus = gatewayRes.ok ? "initiated" : "gateway_error";
    } catch {
      analysisStatus = "gateway_unreachable";
    }
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: requestId,
      client_id: authResult.data.client.id,
      data: {
        competitor: addResult.competitor,
        analysis_status: analysisStatus,
      },
    },
    { status: 201 }
  );
}
