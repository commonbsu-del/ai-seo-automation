import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getActiveJob } from "@/lib/data/jobs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;
  const url = new URL(request.url);

  const clientId = url.searchParams.get("client_id") || url.searchParams.get("clientId");
  const jobType = url.searchParams.get("job_type") || url.searchParams.get("jobType");
  const entityKey = url.searchParams.get("entity_key") || url.searchParams.get("entityKey") || undefined;
  const entityValue = url.searchParams.get("entity_value") || url.searchParams.get("entityValue") || undefined;

  // Authorize client access first
  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  if (!jobType) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "missing_param",
          message: "job_type parameter is required.",
        },
      },
      { status: 400 }
    );
  }

  const activeJob = await getActiveJob(
    authResult.data.client.id,
    jobType,
    entityKey,
    entityValue
  );

  return NextResponse.json(
    {
      ok: true,
      request_id: requestId,
      data: activeJob
        ? {
            id: activeJob.id,
            client_id: activeJob.clientId,
            agent_type: activeJob.agentType,
            job_type: activeJob.jobType,
            priority: activeJob.priority,
            status: activeJob.status,
            error_message: activeJob.errorMessage,
            started_at: activeJob.startedAt,
            created_at: activeJob.createdAt,
            updated_at: activeJob.updatedAt,
          }
        : null,
    },
    { status: 200 }
  );
}
