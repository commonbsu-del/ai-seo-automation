import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientKeywords, type KeywordFilterOptions } from "@/lib/data/keywords";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/keywords
 * Reads client-scoped stored keyword universe directly from Supabase.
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

  const options: KeywordFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    intent: url.searchParams.get("intent") || undefined,
    category: url.searchParams.get("category") || undefined,
    priority: url.searchParams.get("priority") || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "100", 10)),
    sortBy: (url.searchParams.get("sortBy") as KeywordFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as KeywordFilterOptions["sortOrder"]) || undefined,
  };

  try {
    const result = await getClientKeywords(authResult.data.client.id, options);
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
    console.error(`[GET /api/seo/keywords error] [request_id=${requestId}]`, error);
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "query_failed",
          message: "Failed to load keywords from database.",
        },
      },
      { status: 500 }
    );
  }
}
