import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { callSeoGateway } from "@/lib/n8n/seo-gateway";

export const dynamic = "force-dynamic";

const keywordsResearchSchema = z.object({
  client_id: z.string().uuid(),
  seed_keyword: z.string().trim().min(1, "seed_keyword is required").max(200, "seed_keyword is too long"),
  related_limit: z.number().int().min(1).max(100).optional(),
  suggestions_limit: z.number().int().min(1).max(100).optional(),
  max_keywords: z.number().int().min(1).max(500).optional(),
  serp_depth: z.number().int().min(1).max(100).optional(),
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

  const parsed = keywordsResearchSchema.safeParse(body);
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
    action: "research_keywords",
    clientId: authResult.data.client.id,
    requestId,
    payload: {
      seed_keyword: parsed.data.seed_keyword,
      ...(parsed.data.related_limit !== undefined && { related_limit: parsed.data.related_limit }),
      ...(parsed.data.suggestions_limit !== undefined && { suggestions_limit: parsed.data.suggestions_limit }),
      ...(parsed.data.max_keywords !== undefined && { max_keywords: parsed.data.max_keywords }),
      ...(parsed.data.serp_depth !== undefined && { serp_depth: parsed.data.serp_depth }),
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
