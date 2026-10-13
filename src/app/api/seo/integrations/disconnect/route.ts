import { NextRequest, NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { disconnectClientIntegration } from "@/lib/data/integrations";
import type { IntegrationProvider } from "@/data/mock-integrations";

export const dynamic = "force-dynamic";

const ALLOWED_PROVIDERS: IntegrationProvider[] = ["gsc", "ga4", "shopify"];

export async function POST(req: NextRequest) {
  const requestId = `web_${crypto.randomUUID()}`;
  try {
    const body = await req.json().catch(() => ({}));
    const clientId = body.client_id || body.clientId;
    const provider = body.provider?.toLowerCase() as IntegrationProvider;

    if (!clientId) {
      return NextResponse.json({ ok: false, request_id: requestId, error: "Missing client_id" }, { status: 400 });
    }

    if (!provider || !ALLOWED_PROVIDERS.includes(provider)) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: `Invalid provider. Must be one of: ${ALLOWED_PROVIDERS.join(", ")}` },
        { status: 400 }
      );
    }

    // Enforce server authorization and admin role for this client
    const authResult = await requireSeoClientAccess(clientId, requestId, {
      requiredRoles: ["agency_admin", "client_admin"],
    });
    if (!authResult.ok) {
      return authResult.response;
    }

    const result = await disconnectClientIntegration(clientId, provider);

    if (!result.success) {
      return NextResponse.json({ ok: false, request_id: requestId, error: result.error || "Failed to disconnect" }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      provider,
      status: "Disconnected",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ ok: false, request_id: requestId, error: msg }, { status: 500 });
  }
}
