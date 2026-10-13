import { NextResponse } from "next/server";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getDashboardData } from "@/lib/data/dashboard";
import { syncClientIntegration } from "@/lib/data/integrations";
import { createAdminClient } from "@/lib/supabase/admin";
import type { IntegrationProvider } from "@/data/mock-integrations";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/dashboard?client_id=...
 *
 * Reads authoritative stored data from Supabase and aggregates metrics.
 * Strictly scoped by client_id.
 * ZERO n8n workflow calls. ZERO external provider API calls.
 */
export async function GET(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;
  const url = new URL(request.url);
  const clientId = url.searchParams.get("client_id") || url.searchParams.get("clientId");

  // Validate server-enforced client access
  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const client = authResult.data.client;

  try {
    const data = await getDashboardData(client.id, client.name);

    return NextResponse.json(
      {
        ok: true,
        request_id: requestId,
        data,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load dashboard data";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "dashboard_aggregation_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/seo/dashboard
 *
 * Enqueues asynchronous Phase 14 background agent_jobs for eligible connected integrations.
 * Non-blocking: returns job IDs immediately without holding the HTTP request open.
 * Deduplication guard: Reuses existing active queued/running jobs.
 * Scope: GSC, GA4, and Shopify only when connected.
 */
export async function POST(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;

  let body: { client_id?: string; clientId?: string; providers?: string[] } = {};
  try {
    body = await request.json();
  } catch {
    // Body is optional if client_id is passed in search params
  }

  const url = new URL(request.url);
  const clientId =
    body.client_id ||
    body.clientId ||
    url.searchParams.get("client_id") ||
    url.searchParams.get("clientId");

  // Validate server-enforced client access
  const authResult = await requireSeoClientAccess(clientId, requestId, {
    disallowViewer: true,
  });
  if (!authResult.ok) {
    return authResult.response;
  }

  const client = authResult.data.client;

  try {
    const admin = createAdminClient();

    // Determine eligible connected integrations for this client
    const { data: integrations, error: intError } = await admin
      .from("client_integrations")
      .select("provider, status")
      .eq("client_id", client.id);

    if (intError) {
      return NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "integration_lookup_failed",
            message: intError.message,
          },
        },
        { status: 500 }
      );
    }

    const eligibleProviders: IntegrationProvider[] = [];
    (integrations || []).forEach((row) => {
      const p = (row.provider?.toLowerCase() || "") as IntegrationProvider;
      const s = (row.status || "").toLowerCase();
      // Only refresh if explicitly connected. Disconnected, error, and expired are not refreshed.
      if (s === "connected" && (p === "gsc" || p === "ga4" || p === "shopify")) {
        eligibleProviders.push(p);
      }
    });

    if (eligibleProviders.length === 0) {
      return NextResponse.json(
        {
          ok: true,
          request_id: requestId,
          data: {
            refreshing: false,
            message: "No connected data sources eligible for background refresh.",
            jobs: [],
          },
        },
        { status: 200 }
      );
    }

    // Enqueue Phase 14 background jobs with deduplication
    const jobPromises = eligibleProviders.map(async (provider) => {
      const syncResult = await syncClientIntegration(client.id, provider);
      return {
        provider,
        success: syncResult.success,
        jobId: syncResult.jobId,
        error: syncResult.error,
      };
    });

    const jobResults = await Promise.all(jobPromises);

    return NextResponse.json(
      {
        ok: true,
        request_id: requestId,
        data: {
          refreshing: true,
          client_id: client.id,
          message: `Enqueued background refresh for ${jobResults.filter((j) => j.success).length} data source(s).`,
          jobs: jobResults,
        },
      },
      { status: 202 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to initiate dashboard refresh";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: {
          code: "refresh_enqueue_failed",
          message,
        },
      },
      { status: 500 }
    );
  }
}
