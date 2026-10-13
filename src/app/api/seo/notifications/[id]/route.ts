import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { markNotificationRead, dismissNotification } from "@/lib/data/notifications";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/seo/notifications/[id]
 * Body: { client_id: string, action?: "mark_read" | "dismiss", read?: boolean }
 *
 * Marks an individual notification as read or dismissed for the current user.
 */
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = `notif_patch_${crypto.randomUUID()}`;
  const { id: notificationId } = await context.params;

  try {
    const body = await req.json().catch(() => ({}));
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(notificationId)) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: { code: "invalid_notification_id", message: "Invalid notification ID format" } },
        { status: 400 }
      );
    }

    const clientId = body.client_id || body.clientId;
    const action = body.action || (body.is_dismissed ? "dismiss" : "mark_read");
    const read = body.is_read !== undefined ? Boolean(body.is_read) : (body.read !== undefined ? Boolean(body.read) : true);

    if (!clientId) {
      return NextResponse.json(
        { ok: false, request_id: requestId, error: { code: "missing_client_id", message: "client_id is required" } },
        { status: 400 }
      );
    }

    const authResult = await requireSeoClientAccess(clientId, requestId);
    if (!authResult.ok) {
      return authResult.response;
    }

    const { client, userId } = authResult.data;

    if (action === "dismiss") {
      await dismissNotification({
        notificationId,
        clientId: client.id,
        userId,
      });

      return NextResponse.json({
        ok: true,
        request_id: requestId,
        is_dismissed: true,
        isDismissed: true,
        data: {
          id: notificationId,
          is_dismissed: true,
          isDismissed: true,
          dismissed: true,
        },
      });
    }

    // Default: mark read or unread
    const res = await markNotificationRead({
      notificationId,
      clientId: client.id,
      userId,
      read,
    });

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      is_read: res.isRead,
      isRead: res.isRead,
      data: {
        id: notificationId,
        is_read: res.isRead,
        isRead: res.isRead,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update notification";
    return NextResponse.json(
      { ok: false, request_id: requestId, error: { code: "notification_update_failed", message: msg } },
      { status: 500 }
    );
  }
}
