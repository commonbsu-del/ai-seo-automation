import { NextRequest, NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { syncClientIntegration } from "@/lib/data/integrations";
import type { IntegrationProvider } from "@/data/mock-integrations";

export const dynamic = "force-dynamic";

const ALLOWED_PROVIDERS: IntegrationProvider[] = ["gsc", "ga4", "shopify"];

export async function POST(req: NextRequest) {
  const requestId = `web_${crypto.randomUUID()}`;
  try {
    const body = await req.json().catch(() => ({}));
    const clientId = body.client_id || body.clientId;
    const provider = (body.provider || body.platform)?.toLowerCase() as IntegrationProvider;

    if (!clientId) {
      return NextResponse.json({ ok: false, request_id: requestId, error: "Missing client_id" }, { status: 400 });
    }

    // Enforce server authorization for this client
    const authResult = await requireSeoClientAccess(clientId, requestId, {
      disallowViewer: true,
    });
    if (!authResult.ok) {
      return authResult.response;
    }

    if (!provider || !ALLOWED_PROVIDERS.includes(provider)) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: `Invalid provider. Must be one of: ${ALLOWED_PROVIDERS.join(", ")}` },
        { status: 400 }
      );
    }

    const result = await syncClientIntegration(clientId, provider);

    if (!result.success) {
      return NextResponse.json({ ok: false, request_id: requestId, error: result.error || "Failed to trigger sync" }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      provider,
      jobId: result.jobId,
      status: "queued",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ ok: false, request_id: requestId, error: msg }, { status: 500 });
  }
}
