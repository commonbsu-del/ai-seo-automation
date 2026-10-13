import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientReports, type ReportFilterOptions } from "@/lib/data/reports";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/reports
 * Pure Supabase read: queries client-scoped reports from public.seo_reports.
 * 0 n8n calls, 0 Gateway calls.
 */
export async function GET(request: Request) {
  const requestId = `rep_get_${crypto.randomUUID()}`;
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

  const options: ReportFilterOptions = {
    search: url.searchParams.get("search") || undefined,
    type: url.searchParams.get("type") || undefined,
    period: url.searchParams.get("period") || undefined,
    generatedBy: url.searchParams.get("generatedBy") || undefined,
    page: parseInt(url.searchParams.get("page") || "1", 10),
    pageSize: Math.min(250, parseInt(url.searchParams.get("pageSize") || "100", 10)),
    sortBy: (url.searchParams.get("sortBy") as ReportFilterOptions["sortBy"]) || undefined,
    sortOrder: (url.searchParams.get("sortOrder") as ReportFilterOptions["sortOrder"]) || undefined,
  };

  try {
    const result = await getClientReports(authResult.data.client.id, options);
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
    const message = err instanceof Error ? err.message : "Failed to load reports.";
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
