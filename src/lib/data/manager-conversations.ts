import { createClient } from "@/lib/supabase/server";
import type { NormalizedManagerOutput } from "@/lib/n8n/normalize-manager";
import type { ConversationHistoryItem, ManagerMessageData } from "@/data/mock-manager";
import type { Tables, TablesInsert, Json } from "@/lib/supabase/types";

export interface SaveMessageParams {
  conversationId: string;
  clientId: string;
  role: "user" | "manager" | "assistant";
  content: string;
  status: "completed" | "analyzing" | "partial" | "failed" | "no-data";
  structuredResponse?: NormalizedManagerOutput | null;
}

/**
 * Derives a clean conversation title from the first user message.
 */
export function deriveConversationTitle(message: string): string {
  const clean = message.trim().replace(/^["']|["']$/g, "");
  if (!clean) return "SEO Investigation";
  const firstSentence = clean.split(/[.?!]/)[0]?.trim() || clean;
  if (firstSentence.length <= 40) {
    return firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1);
  }
  return firstSentence.slice(0, 37) + "...";
}

/**
 * Computes conversation history grouping ("TODAY", "YESTERDAY", "PREVIOUS 7 DAYS")
 */
function deriveConversationGroup(dateStr: string): "TODAY" | "YESTERDAY" | "PREVIOUS 7 DAYS" {
  const date = new Date(dateStr);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  if (isToday) return "TODAY";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();
  if (isYesterday) return "YESTERDAY";

  return "PREVIOUS 7 DAYS";
}

/**
 * Formats ISO timestamp to human-readable string (e.g., "11:56 AM" or "Oct 3, 11:56 AM")
 */
function formatMessageTimestamp(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d);
  } catch {
    return dateStr;
  }
}

/**
 * Converts a database message row into the frontend ManagerMessageData view model.
 */
export function mapRowToManagerMessage(row: Tables<"seo_manager_messages">): ManagerMessageData {
  const structured = (row.structured_response || null) as NormalizedManagerOutput | null;

  if (row.role === "user") {
    return {
      id: row.id,
      role: "user",
      content: row.content,
      timestamp: formatMessageTimestamp(row.created_at),
      status: "completed",
    };
  }

  // Assistant / manager response
  const status = (structured?.status || row.status || "completed") as ManagerMessageData["status"];
  const content = structured?.answer || row.content;

  const recommendedAction =
    structured?.recommended_action &&
    typeof structured.recommended_action === "object" &&
    "title" in structured.recommended_action &&
    structured.recommended_action.title
      ? {
          id: structured.recommended_action.id || `rec-${row.id}`,
          priority: structured.recommended_action.priority || "HIGH",
          title: structured.recommended_action.title,
          description: structured.recommended_action.description || "",
          relatedEntity: structured.recommended_action.related_entity || "Organic Search Optimization",
          actionHref: structured.recommended_action.action_href || "/products",
          impact: structured.recommended_action.impact,
        }
      : undefined;

  const actionLinks = Array.isArray(structured?.links)
    ? structured.links
        .filter((l) => typeof l.href === "string" && l.href.startsWith("/") && !l.href.startsWith("//"))
        .map((l) => ({ label: l.label, href: l.href }))
    : undefined;

  return {
    id: row.id,
    role: "manager",
    content,
    timestamp: formatMessageTimestamp(row.created_at),
    status,
    errorMessage: status === "failed" ? content : undefined,
    sources: Array.isArray(structured?.sources) ? structured.sources : undefined,
    freshnessLabel: structured?.sources?.[0]?.freshness,
    recommendedAction,
    resultBlocks: Array.isArray(structured?.result_blocks) ? structured.result_blocks : undefined,
    actionLinks,
  };
}

/**
 * Fetches all conversations for a specific client (enforces client boundary via RLS and client_id).
 */
export async function getClientConversations(
  clientId: string,
  clientName: string = "Client"
): Promise<ConversationHistoryItem[]> {
  const supabase = await createClient();

  const { data: convRows, error } = await supabase
    .from("seo_manager_conversations")
    .select("*")
    .eq("client_id", clientId)
    .order("updated_at", { ascending: false });

  if (error || !convRows) {
    return [];
  }

  return convRows.map((c) => ({
    id: c.id,
    clientId: c.client_id,
    clientName,
    title: c.title,
    timestamp: formatMessageTimestamp(c.updated_at),
    group: deriveConversationGroup(c.updated_at),
    messages: [], // Populated on demand when conversation is opened
  }));
}

/**
 * Fetches a single conversation with all its messages for the client.
 */
export async function getClientConversationWithMessages(
  clientId: string,
  conversationId: string,
  clientName: string = "Client"
): Promise<ConversationHistoryItem | null> {
  const supabase = await createClient();

  const { data: convRow, error: convError } = await supabase
    .from("seo_manager_conversations")
    .select("*")
    .eq("id", conversationId)
    .eq("client_id", clientId)
    .single();

  if (convError || !convRow) {
    return null;
  }

  const { data: msgRows } = await supabase
    .from("seo_manager_messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .eq("client_id", clientId)
    .order("created_at", { ascending: true });

  const messages: ManagerMessageData[] = (msgRows || []).map(mapRowToManagerMessage);

  return {
    id: convRow.id,
    clientId: convRow.client_id,
    clientName,
    title: convRow.title,
    timestamp: formatMessageTimestamp(convRow.updated_at),
    group: deriveConversationGroup(convRow.updated_at),
    messages,
  };
}

/**
 * Creates a new conversation record for the client.
 */
export async function createConversationRecord(
  clientId: string,
  userId: string | null,
  title: string,
  id?: string
): Promise<{ id: string; title: string } | null> {
  const supabase = await createClient();

  const insertPayload: TablesInsert<"seo_manager_conversations"> = {
    client_id: clientId,
    user_id: userId,
    title,
  };
  if (id) {
    insertPayload.id = id;
  }

  const { data, error } = await supabase
    .from("seo_manager_conversations")
    .insert(insertPayload)
    .select("id, title")
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

/**
 * Updates a conversation's title.
 */
export async function updateConversationTitle(
  clientId: string,
  conversationId: string,
  title: string
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("seo_manager_conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", conversationId)
    .eq("client_id", clientId);

  return !error;
}

/**
 * Deletes a conversation and cascades to its messages.
 */
export async function deleteConversationRecord(
  clientId: string,
  conversationId: string
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("seo_manager_conversations")
    .delete()
    .eq("id", conversationId)
    .eq("client_id", clientId);

  return !error;
}

/**
 * Persists a user or manager message to the database.
 */
export async function persistManagerMessage(params: SaveMessageParams): Promise<string | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("seo_manager_messages")
    .insert({
      conversation_id: params.conversationId,
      client_id: params.clientId,
      role: params.role,
      content: params.content,
      status: params.status,
      structured_response: (params.structuredResponse as unknown as Json) || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return null;
  }

  // Touch conversation updated_at
  await supabase
    .from("seo_manager_conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", params.conversationId)
    .eq("client_id", params.clientId);

  return data.id;
}
