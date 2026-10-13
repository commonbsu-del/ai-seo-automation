import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getNotifications, createNotification, type NotificationSeverity } from "@/lib/data/notifications";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/notifications?client_id=...&page=1&pageSize=20&filter=all|unread|read&severity=...
 *
 * Reads stored notifications from Supabase for the authenticated client.
 * Merges per-user read/dismiss state for the requesting user.
 * ZERO workflow or provider calls triggered.
 */
export async function GET(req: NextRequest) {
  const requestId = `notif_${crypto.randomUUID()}`;
  const url = new URL(req.url);
  const clientId = url.searchParams.get("client_id") || url.searchParams.get("clientId");
  const filter = url.searchParams.get("filter") as "all" | "unread" | "read" | null;
  const severity = url.searchParams.get("severity") as NotificationSeverity | null;
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const pageSize = parseInt(url.searchParams.get("pageSize") || url.searchParams.get("limit") || "20", 10);

  // Authenticate user & verify client access
  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const { client, userId } = authResult.data;

  try {
    const result = await getNotifications({
      clientId: client.id,
      userId,
      page,
      pageSize,
      filter: filter || "all",
      severity: severity || undefined,
    });

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      notifications: result.notifications,
      unread_count: result.unreadCount,
      total: result.total,
      page: result.page,
      page_size: result.pageSize,
      has_more: result.hasMore,
      data: {
        notifications: result.notifications,
        unread_count: result.unreadCount,
        total: result.total,
        page: result.page,
        page_size: result.pageSize,
        has_more: result.hasMore,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load notifications";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "notifications_fetch_failed", message: msg },
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/seo/notifications
 *
 * Secure server-to-server ingestion endpoint for n8n workflows and background agents.
 * Authenticated via x-internal-secret or Authorization: Bearer <INTERNAL_API_SECRET>.
 */
export async function POST(req: NextRequest) {
  const requestId = `notif_ingest_${crypto.randomUUID()}`;

  // 1. Verify internal service authorization
  const authHeader = req.headers.get("authorization") || "";
  const internalSecretHeader = req.headers.get("x-internal-secret") || "";
  const expectedSecret = process.env.INTERNAL_API_SECRET || process.env.SEO_UI_GATEWAY_SECRET;
  const providedSecret = authHeader.replace(/^Bearer\s+/i, "") || internalSecretHeader;

  let isAuthorized = false;
  if (expectedSecret && providedSecret) {
    const expBuf = Buffer.from(expectedSecret, "utf-8");
    const provBuf = Buffer.from(providedSecret, "utf-8");
    if (expBuf.length === provBuf.length && crypto.timingSafeEqual(expBuf, provBuf)) {
      isAuthorized = true;
    }
  }

  if (!isAuthorized) {
    return NextResponse.json(
      { ok: false, request_id: requestId, error: "Unauthorized: Invalid or missing internal service secret" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const clientId = body.client_id || body.clientId;
    const notificationType = body.notification_type || body.type;
    const title = body.title;
    const message = body.message || body.summary;

    if (!clientId || !notificationType || !title || !message) {
      return NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: "Missing required fields: client_id, notification_type, title, message",
        },
        { status: 400 }
      );
    }

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(String(clientId).trim())) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: "Invalid client_id format. Must be a valid UUID." },
        { status: 400 }
      );
    }

    const created = await createNotification({
      clientId: String(clientId).trim(),
      notificationType: String(notificationType).trim(),
      title: String(title).trim(),
      message: String(message).trim(),
      severity: body.severity,
      sourceWorkflow: body.source_workflow || body.sourceWorkflow || "n8n",
      sourceRunId: body.source_run_id || body.sourceRunId,
      relatedEntityType: body.related_entity_type || body.relatedEntityType,
      relatedEntityId: body.related_entity_id || body.relatedEntityId,
      actionUrl: body.action_url || body.actionUrl,
      fingerprint: body.fingerprint,
      metadata: body.metadata,
    });

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      data: {
        notification_id: created.notificationId,
        id: created.notificationId,
        action_url: (body.action_url || body.actionUrl) ? String(body.action_url || body.actionUrl).startsWith("/") ? (body.action_url || body.actionUrl) : null : null,
        duplicate: created.duplicate,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create notification";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "notification_create_failed", message: msg },
      },
      { status: 500 }
    );
  }
}
