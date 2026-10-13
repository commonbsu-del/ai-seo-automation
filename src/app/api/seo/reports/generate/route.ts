import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { callSeoGateway } from "@/lib/n8n/seo-gateway";

export const dynamic = "force-dynamic";

const reportGenerateSchema = z.object({
  client_id: z.string().uuid(),
  report_action: z.string().trim().min(1).max(100).optional(),
  report_type: z.string().trim().min(1).max(100).optional(),
  report_id: z.string().trim().min(1).max(100).optional(),
  period_start: z.string().trim().min(1).max(50).optional(),
  period_end: z.string().trim().min(1).max(50).optional(),
  comparison_start: z.string().trim().min(1).max(50).optional(),
  comparison_end: z.string().trim().min(1).max(50).optional(),
  limit: z.number().int().min(1).max(100).optional(),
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
  if (!body.report_type && body.reportType) body.report_type = body.reportType;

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

  const parsed = reportGenerateSchema.safeParse(body);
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
    action: "generate_report",
    clientId: authResult.data.client.id,
    requestId,
    payload: {
      ...(parsed.data.report_action ? { report_action: parsed.data.report_action } : {}),
      ...(parsed.data.report_type ? { report_type: parsed.data.report_type } : {}),
      ...(parsed.data.report_id ? { report_id: parsed.data.report_id } : {}),
      ...(parsed.data.period_start ? { period_start: parsed.data.period_start } : {}),
      ...(parsed.data.period_end ? { period_end: parsed.data.period_end } : {}),
      ...(parsed.data.comparison_start ? { comparison_start: parsed.data.comparison_start } : {}),
      ...(parsed.data.comparison_end ? { comparison_end: parsed.data.comparison_end } : {}),
      ...(parsed.data.limit !== undefined && { limit: parsed.data.limit }),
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

  // Resolve persisted report identity from Supabase
  const dataObj = (gatewayResult.data || {}) as Record<string, unknown>;
  let persistedReportId = (dataObj.report_id || dataObj.id || (dataObj.report as { id?: string } | undefined)?.id) as string | undefined;

  if (!persistedReportId) {
    try {
      const { createClient } = await import("@/lib/supabase/server");
      const supabase = await createClient();
      let q = supabase
        .from("seo_reports")
        .select("id")
        .eq("client_id", authResult.data.client.id);

      if (parsed.data.report_type) {
        q = q.eq("report_type", parsed.data.report_type.toLowerCase());
      }
      if (parsed.data.period_start) {
        q = q.eq("period_start", parsed.data.period_start);
      }
      if (parsed.data.period_end) {
        q = q.eq("period_end", parsed.data.period_end);
      }

      const { data: found } = await q.order("generated_at", { ascending: false }).limit(1).maybeSingle();
      if (found?.id) {
        persistedReportId = found.id;
      }
    } catch {
      // Non-blocking lookup fallback
    }
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: gatewayResult.request_id,
      action: gatewayResult.action,
      client_id: gatewayResult.client_id,
      data: {
        ...dataObj,
        ...(persistedReportId ? { report_id: persistedReportId, id: persistedReportId } : {}),
      },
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
