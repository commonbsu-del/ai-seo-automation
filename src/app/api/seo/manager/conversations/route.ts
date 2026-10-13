import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import {
  getClientConversations,
  createConversationRecord,
} from "@/lib/data/manager-conversations";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = `conv_list_${crypto.randomUUID()}`;
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get("clientId") || searchParams.get("client_id");

  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const conversations = await getClientConversations(
    authResult.data.client.id,
    authResult.data.client.name
  );

  return NextResponse.json({
    ok: true,
    request_id: requestId,
    client_id: authResult.data.client.id,
    data: conversations,
  });
}

const createConvSchema = z.object({
  client_id: z.string().uuid(),
  title: z.string().trim().min(1).max(200).optional(),
});

export async function POST(request: Request) {
  const requestId = `conv_create_${crypto.randomUUID()}`;

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "invalid_json", message: "Invalid JSON body" } },
      { status: 400 }
    );
  }

  const clientId = (body?.client_id || body?.clientId) as string;
  if (!body.client_id && body.clientId) body.client_id = body.clientId;

  const authResult = await requireSeoClientAccess(clientId, requestId);
  if (!authResult.ok) {
    return authResult.response;
  }

  const parsed = createConvSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "validation_error", message: parsed.error.issues[0]?.message } },
      { status: 400 }
    );
  }

  const title = parsed.data.title || "New SEO Conversation";
  const conv = await createConversationRecord(
    authResult.data.client.id,
    authResult.data.userId,
    title
  );

  if (!conv) {
    return NextResponse.json(
      { ok: false, error: { code: "create_failed", message: "Failed to create conversation" } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    request_id: requestId,
    data: conv,
  }, { status: 201 });
}
