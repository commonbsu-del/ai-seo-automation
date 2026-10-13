import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSeoClientAccess } from "@/lib/auth/require-seo-client-access";
import { callSeoGateway } from "@/lib/n8n/seo-gateway";
import { normalizeManagerOutput } from "@/lib/n8n/normalize-manager";
import { createClient } from "@/lib/supabase/server";
import {
  deriveConversationTitle,
  persistManagerMessage,
} from "@/lib/data/manager-conversations";

export const dynamic = "force-dynamic";

const managerSchema = z.object({
  client_id: z.string().uuid(),
  message: z.string().trim().min(1, "Message is required").max(5000, "Message is too long"),
  session_id: z.string().trim().max(200).optional(),
  conversation_id: z.string().trim().max(200).optional(),
});

export async function POST(request: Request) {
  const requestId = `web_${crypto.randomUUID()}`;

  let body: Record<string, unknown> = {};
  let bodyParseFailed = false;
  try {
    body = await request.json();
  } catch {
    bodyParseFailed = true;
  }

  let clientId = (body?.client_id || body?.clientId) as string;
  if (!body.client_id && body.clientId) body.client_id = body.clientId;

  // Authorize user and client access
  const authResult = await requireSeoClientAccess(clientId, requestId);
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

  const parsed = managerSchema.safeParse(body);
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

  clientId = authResult.data.client.id;
  const rawConvId = parsed.data.conversation_id || parsed.data.session_id;
  const supabase = await createClient();

  // Resolve or create conversation ID in database
  let activeConvId: string = "";
  const isUuid = rawConvId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawConvId);

  if (isUuid) {
    // Check if conversation exists for this client
    const { data: existingConv } = await supabase
      .from("seo_manager_conversations")
      .select("id")
      .eq("id", rawConvId)
      .eq("client_id", clientId)
      .single();

    if (existingConv) {
      activeConvId = existingConv.id;
    }
  }

  if (!activeConvId) {
    // Create new conversation
    const title = deriveConversationTitle(parsed.data.message);
    const { data: newConv } = await supabase
      .from("seo_manager_conversations")
      .insert({
        client_id: clientId,
        user_id: authResult.data.userId,
        title,
      })
      .select("id")
      .single();

    if (newConv) {
      activeConvId = newConv.id;
    } else {
      activeConvId = rawConvId || `conv_${crypto.randomUUID()}`;
    }
  }

  // Persist user's message optimistically before gateway call
  if (activeConvId && isUuidOrGenerated(activeConvId)) {
    try {
      await persistManagerMessage({
        conversationId: activeConvId,
        clientId,
        role: "user",
        content: parsed.data.message,
        status: "completed",
      });
    } catch {
      // Non-blocking for gateway
    }
  }

  // Derive identity strictly on the server — never accept spoofed browser values
  const gatewayResult = await callSeoGateway({
    action: "manager",
    clientId,
    requestId,
    payload: {
      message: parsed.data.message,
      session_id: activeConvId,
      user_id: authResult.data.userId,
      user_email: authResult.data.email,
    },
  });

  if (!gatewayResult.ok) {
    // Record error message in database if conversation exists
    if (activeConvId && isUuidOrGenerated(activeConvId)) {
      try {
        await persistManagerMessage({
          conversationId: activeConvId,
          clientId,
          role: "manager",
          content: gatewayResult.error?.message || "The SEO Manager could not complete this request.",
          status: "failed",
        });
      } catch {
        // Safe ignore
      }
    }

    return NextResponse.json(
      {
        ok: false,
        request_id: gatewayResult.request_id,
        error: gatewayResult.error,
      },
      { status: gatewayResult.status }
    );
  }

  // Normalize SEO-00 SEO Manager output into the canonical schema:
  // status, answer, sources[], recommended_action{}, result_blocks[], links[], conversation_id
  const normalizedData = normalizeManagerOutput(
    gatewayResult.data as Record<string, unknown> | null | undefined,
    {
      requestId: gatewayResult.request_id,
      sessionId: activeConvId,
    }
  );

  // Guarantee canonical conversation_id matches the active persistent ID
  if (activeConvId) {
    normalizedData.conversation_id = activeConvId;
  }

  // Persist manager's structured response
  if (activeConvId && isUuidOrGenerated(activeConvId)) {
    try {
      await persistManagerMessage({
        conversationId: activeConvId,
        clientId,
        role: "manager",
        content: normalizedData.answer,
        status: normalizedData.status,
        structuredResponse: normalizedData,
      });
    } catch {
      // Safe ignore
    }
  }

  return NextResponse.json(
    {
      ok: true,
      request_id: gatewayResult.request_id,
      action: gatewayResult.action,
      client_id: gatewayResult.client_id,
      data: normalizedData,
    },
    { status: 200 }
  );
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

function isUuidOrGenerated(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
