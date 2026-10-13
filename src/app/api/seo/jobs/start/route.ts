import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { createAgentJob } from "@/lib/data/jobs";

export const dynamic = "force-dynamic";

const startJobSchema = z.object({
  client_id: z.string().uuid(),
  job_type: z.string().trim().min(1, "job_type is required"),
  agent_type: z.string().trim().min(1).optional(),
  priority: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  payload: z.record(z.string(), z.unknown()).default({}),
  deduplicate: z.boolean().default(true),
});

// Canonical mapping of job_type to specialist agent_type
function inferAgentType(jobType: string, provided?: string): string {
  if (provided) return provided;
  switch (jobType) {
    case "competitor_refresh":
    case "manager_competitor_analysis":
      return "competitor_intelligence";
    case "product_seo_refresh":
    case "product_audit":
      return "product_seo";
    case "rankings_refresh":
    case "rank_check":
      return "rank_checker";
    case "keyword_research":
      return "keyword_intelligence";
    case "report_generation":
      return "reporting";
    default:
      return "seo_specialist";
  }
}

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
  if (!body.job_type && body.jobType) body.job_type = body.jobType;

  // Server authorization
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

  const parsed = startJobSchema.safeParse(body);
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

  const verifiedClientId = authResult.data.client.id;
  const agentType = inferAgentType(parsed.data.job_type, parsed.data.agent_type);

  try {
    const { job, reused } = await createAgentJob({
      clientId: verifiedClientId,
      agentType,
      jobType: parsed.data.job_type,
      priority: parsed.data.priority,
      inputData: parsed.data.payload,
      deduplicate: parsed.data.deduplicate,
    });

    return NextResponse.json(
      {
        ok: true,
        success: true,
        request_id: requestId,
        job_id: job.id,
        status: job.status,
        agent_type: job.agentType,
        job_type: job.jobType,
        reused,
        created_at: job.createdAt,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to start background job.";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "job_start_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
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
