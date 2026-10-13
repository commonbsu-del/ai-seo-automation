import { NextRequest, NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getClientIntegrations } from "@/lib/data/integrations";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const requestId = `web_${crypto.randomUUID()}`;
  try {
    const url = new URL(req.url);
    const clientId = url.searchParams.get("client_id") || url.searchParams.get("clientId");

    if (!clientId) {
      return NextResponse.json({ ok: false, request_id: requestId, error: "Missing client_id parameter" }, { status: 400 });
    }

    // Enforce server authorization for this client
    const authResult = await requireSeoClientAccess(clientId, requestId);
    if (!authResult.ok) {
      return authResult.response;
    }

    const sources = await getClientIntegrations(clientId);

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      sources,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ ok: false, request_id: requestId, error: msg }, { status: 500 });
  }
}
