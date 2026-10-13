import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { callSeoGateway } from "@/lib/n8n/seo-gateway";

export const dynamic = "force-dynamic";

const productAuditSchema = z
  .object({
    client_id: z.string().uuid(),
    product_id: z.string().trim().min(1).optional(),
    product_handle: z.string().trim().min(1).optional(),
    product_name: z.string().trim().min(1).optional(),
    location_code: z.union([z.string().trim().min(1), z.number().int()]).optional(),
    language_code: z.string().trim().min(1).optional(),
    skip_refresh: z.boolean().optional(),
  })
  .refine(
    (data) => Boolean(data.product_id || data.product_handle || data.product_name),
    {
      message: "At least one of product_id, product_handle, or product_name is required.",
      path: ["product_id"],
    }
  );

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

  const parsed = productAuditSchema.safeParse(body);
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
    action: "audit_product",
    clientId: authResult.data.client.id,
    requestId,
    payload: {
      ...(parsed.data.product_id ? { product_id: parsed.data.product_id } : {}),
      ...(parsed.data.product_handle ? { product_handle: parsed.data.product_handle } : {}),
      ...(parsed.data.product_name ? { product_name: parsed.data.product_name } : {}),
      ...(parsed.data.location_code !== undefined ? { location_code: parsed.data.location_code } : {}),
      ...(parsed.data.language_code !== undefined ? { language_code: parsed.data.language_code } : {}),
      ...(parsed.data.skip_refresh !== undefined ? { skip_refresh: parsed.data.skip_refresh } : {}),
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
