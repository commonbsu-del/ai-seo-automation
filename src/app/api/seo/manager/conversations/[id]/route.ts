import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import {
  getClientConversationWithMessages,
  updateConversationTitle,
  deleteConversationRecord,
} from "@/lib/data/manager-conversations";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = `conv_detail_${crypto.randomUUID()}`;
  const { id: conversationId } = await context.params;
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get("clientId") || searchParams.get("client_id");

  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const conversation = await getClientConversationWithMessages(
    authResult.data.client.id,
    conversationId,
    authResult.data.client.name
  );

  if (!conversation) {
    return NextResponse.json(
      {
        ok: false,
        request_id: requestId,
        error: { code: "not_found", message: "Conversation not found or inaccessible." },
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    request_id: requestId,
    client_id: authResult.data.client.id,
    data: conversation,
  });
}

const patchConvSchema = z.object({
  client_id: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required").max(200, "Title is too long"),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = `conv_rename_${crypto.randomUUID()}`;
  const { id: conversationId } = await context.params;

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "invalid_json", message: "Invalid JSON body" } },
      { status: 400 }
    );
  }

  const authResult = await requireSeoClientAccess(body?.client_id, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = patchConvSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "validation_error", message: parsed.error.issues[0]?.message } },
      { status: 400 }
    );
  }

  const updated = await updateConversationTitle(
    authResult.data.client.id,
    conversationId,
    parsed.data.title
  );

  if (!updated) {
    return NextResponse.json(
      { ok: false, error: { code: "update_failed", message: "Failed to update conversation title." } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    request_id: requestId,
    data: { id: conversationId, title: parsed.data.title },
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = `conv_del_${crypto.randomUUID()}`;
  const { id: conversationId } = await context.params;
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get("clientId") || searchParams.get("client_id");

  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const deleted = await deleteConversationRecord(authResult.data.client.id, conversationId);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: { code: "delete_failed", message: "Failed to delete conversation." } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    request_id: requestId,
  });
}
