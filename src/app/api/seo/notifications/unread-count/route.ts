import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { getUnreadNotificationCount } from "@/lib/data/notifications";

export const dynamic = "force-dynamic";

/**
 * GET /api/seo/notifications/unread-count?client_id=...
 *
 * Fast unread counter endpoint for the notification bell badge.
 * Evaluates accurate count for the authenticated client and user.
 */
export async function GET(req: NextRequest) {
  const requestId = `notif_count_${crypto.randomUUID()}`;
  const url = new URL(req.url);
  const clientId = url.searchParams.get("client_id") || url.searchParams.get("clientId");

  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const { client, userId } = authResult.data;

  try {
    const unreadCount = await getUnreadNotificationCount(client.id, userId);

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      unread_count: unreadCount,
      data: {
        unread_count: unreadCount,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch unread count";
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "unread_count_failed", message: msg },
      },
      { status: 500 }
    );
  }
}
