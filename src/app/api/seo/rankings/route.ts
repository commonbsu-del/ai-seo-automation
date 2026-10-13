import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientRankings, type RankingFilterOptions } from "@/lib/data/rankings";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/rankings
 * Reads client-scoped stored rankings directly from Supabase.
 * Strictly reads Supabase. NEVER invokes n8n or triggers external APIs.
 */
export async function GET(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;
  const url = new URL(request.url);
  const clientId = url.searchParams.get("clientId") || url.searchParams.get("client_id");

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

  const options: RankingFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    tier: url.searchParams.get("tier") || undefined,
    device: url.searchParams.get("device") || undefined,
    sortBy: (url.searchParams.get("sortBy") as RankingFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as RankingFilterOptions["sortOrder"]) || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "100", 10)),
  };

  try {
    const result = await getClientRankings(authResult.data.client.id, options);
    return NextResponse.json(
      {
        ok: true,
        request_id: requestId,
        client_id: authResult.data.client.id,
        data: result.data,
        distribution: result.distribution,
        pagination: result.pagination,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load rankings";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "rankings_query_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}
