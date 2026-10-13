import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { callSeoGateway } from "@/lib/n8n/seo-gateway";

export const dynamic = "force-dynamic";

const competitorAnalyzeSchema = z.object({
  client_id: z.string().uuid(),
  competitor_domain: z.string().trim().min(1).max(255).optional(),
  competitor_name: z.string().trim().min(1).max(255).optional(),
  competitor_type: z.string().trim().min(1).max(100).optional(),
  keyword_limit: z.number().int().min(1).max(200).optional(),
  max_competitors: z.number().int().min(1).max(50).optional(),
  options: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;

  let body: Record<string, unknown> = {};
  let bodyParseFailed = false;
  try {
    body = await request.json();
  } catch {
    bodyParseFailed = true;
  }

  const clientId = (body?.client_id || body?.clientId) as string;
  if (!body.client_id && body.clientId) body.client_id = body.clientId;

  // Authorize user and client access
  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  if (bodyParseFailed) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_request",
          message: "Invalid JSON request body.",
        },
      },
      { status: 400 }
    );
  }

  const parsed = competitorAnalyzeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_request",
          message: parsed.error.issues[0]?.message || "Invalid request parameters.",
        },
      },
      { status: 400 }
    );
  }

  const gatewayResult = await callSeoGateway({
    action: "analyze_competitor",
    clientId: authResult.data.client.id,
    requestId,
    payload: {
      ...(parsed.data.competitor_domain ? { competitor_domain: parsed.data.competitor_domain } : {}),
      ...(parsed.data.competitor_name ? { competitor_name: parsed.data.competitor_name } : {}),
      ...(parsed.data.competitor_type ? { competitor_type: parsed.data.competitor_type } : {}),
      ...(parsed.data.keyword_limit !== undefined && { keyword_limit: parsed.data.keyword_limit }),
      ...(parsed.data.max_competitors !== undefined && { max_competitors: parsed.data.max_competitors }),
      ...(parsed.data.options !== undefined && { options: parsed.data.options }),
    },
  });

  if (!gatewayResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        request_id: gatewayResult.request_id,
        error: gatewayResult.error,
      },
      { status: gatewayResult.status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: gatewayResult.request_id,
      action: gatewayResult.action,
      client_id: gatewayResult.client_id,
      data: gatewayResult.data,
    },
    { status: 200 }
  );
}

export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "method_not_allowed",
        message: "Method GET not allowed. Use POST.",
      },
    },
    { status: 405 }
  );
}
