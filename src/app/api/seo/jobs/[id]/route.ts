import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getJobById } from "@/lib/data/jobs";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = `web_${crypto.randomUUID()}`;
  const { id: jobId } = await params;

  const url = new URL(request.url);
  const clientId = url.searchParams.get("client_id") || url.searchParams.get("clientId");

  if (!jobId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(jobId)) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_job_id",
          message: "A valid job UUID is required.",
        },
      },
      { status: 400 }
    );
  }

  // Authorize client access
  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const job = await getJobById(authResult.data.client.id, jobId);

  if (!job) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "job_not_found",
          message: "Job not found or access restricted to authorized client.",
        },
      },
      { status: 404 }
    );
  }

  // Safe client response — omits raw internal secrets while surfacing real progress metadata
  return NextResponse.json(
    {
      ok: true,
      request_id: requestId,
      data: {
        id: job.id,
        client_id: job.clientId,
        agent_type: job.agentType,
        job_type: job.jobType,
        priority: job.priority,
        status: job.status,
        error_message: job.errorMessage,
        started_at: job.startedAt,
        completed_at: job.completedAt,
        created_at: job.createdAt,
        updated_at: job.updatedAt,
        // Include summary signals from outputData if present
        output_summary: job.outputData?.summary || null,
      },
    },
    { status: 200 }
  );
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = `web_${crypto.randomUUID()}`;
  const { id: jobId } = await params;

  if (!jobId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(jobId)) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "invalid_job_id",
          message: "A valid job UUID is required.",
        },
      },
      { status: 400 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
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

  const clientId = body?.client_id || body?.clientId;

  // Authorize client access and enforce non-viewer write permissions
  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  // Verify the job strictly belongs to the caller's authorized client
  const job = await getJobById(authResult.data.client.id, jobId);
  if (!job) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "job_not_found",
          message: "Job not found or access restricted to authorized client.",
        },
      },
      { status: 404 }
    );
  }

  const action = String(body.action || "").toLowerCase();
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();

  if (action === "cancel") {
    const { error: updateErr } = await supabase
      .from("agent_jobs")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("client_id", authResult.data.client.id);

    if (updateErr) {
      return NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: { code: "update_failed", message: updateErr.message },
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      data: { id: jobId, status: "cancelled" },
    });
  }

  if (action === "retry") {
    const { error: updateErr } = await supabase
      .from("agent_jobs")
      .update({
        status: "queued",
        retry_count: (job.retryCount || 0) + 1,
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("client_id", authResult.data.client.id);

    if (updateErr) {
      return NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: { code: "update_failed", message: updateErr.message },
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      data: { id: jobId, status: "queued", retry_count: (job.retryCount || 0) + 1 },
    });
  }

  return NextResponse.json(
    {
      ok: false,
      request_id: requestId,
      error: {
        code: "invalid_action",
        message: "Unsupported action. Allowed actions: 'cancel', 'retry'.",
      },
    },
    { status: 400 }
  );
}

