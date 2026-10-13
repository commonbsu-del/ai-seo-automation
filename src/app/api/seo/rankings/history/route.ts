import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getKeywordRankingHistory } from "@/lib/data/rankings";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/rankings/history
 * Reads client-scoped keyword historical snapshots directly from Supabase.
 * Strictly reads Supabase. NEVER invokes n8n.
 */
export async function GET(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;
  const url = new URL(request.url);
  const clientId = url.searchParams.get("clientId") || url.searchParams.get("client_id");
  const keywordId = url.searchParams.get("keywordId") || url.searchParams.get("keyword_id");

  if (!clientId || !keywordId) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_parameters",
          message: "Both clientId and keywordId are required.",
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

  try {
    const result = await getKeywordRankingHistory(authResult.data.client.id, keywordId);
    return NextResponse.json(
      {
        ok: true,
        request_id: requestId,
        client_id: authResult.data.client.id,
        keyword_id: keywordId,
        ...result,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load keyword history";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "history_query_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}
