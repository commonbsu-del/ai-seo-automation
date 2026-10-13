import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { markAllNotificationsRead } from "@/lib/data/notifications";

export const dynamic = "force-dynamic";

/**
 * POST /api/seo/notifications/mark-all-read
 * Body: { client_id: string }
 *
 * Marks all notifications for the active client as read for the authenticated user.
 */
export async function POST(req: NextRequest) {
  const requestId = `notif_mark_all_${crypto.randomUUID()}`;

  try {
    const body = await req.json().catch(() => ({}));
    const clientId = body.client_id || body.clientId;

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

    const result = await markAllNotificationsRead({
      clientId: client.id,
      userId,
    });

    return NextResponse.json({
      ok: true,
      request_id: requestId,
      data: {
        updated_count: result.updatedCount,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to mark all notifications as read";
    return NextResponse.json(
      { ok: false, request_id: requestId, error: { code: "mark_all_read_failed", message: msg } },
      { status: 500 }
    );
  }
}
