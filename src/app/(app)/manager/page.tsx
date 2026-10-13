"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type {
  ConversationHistoryItem,
  ManagerMessageData,
  RecommendedAction,
} from "@/data/mock-manager";
import { ManagerHeader } from "@/components/manager/manager-header";
import { ManagerEmptyState } from "@/components/manager/manager-empty-state";
import { UserQuery } from "@/components/manager/user-query";
import { ManagerResponse } from "@/components/manager/manager-response";
import { ManagerComposer } from "@/components/manager/manager-composer";
import { HistoryDrawer } from "@/components/manager/history-drawer";
import { CreateTaskSheet } from "@/components/manager/create-task-sheet";
import { useToast } from "@/components/ui/toast";
import { useActiveClient } from "@/contexts/client-context";
import type { NormalizedManagerOutput } from "@/lib/n8n/normalize-manager";

const MANAGER_CONTENT_COLUMN = "w-full max-w-[930px] mx-auto px-4 sm:px-6";

function formatTime(d: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function SeoManagerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  const { clientId, clientName } = useActiveClient();

  const [conversations, setConversations] = React.useState<ConversationHistoryItem[]>([]);
  const [activeConversationId, setActiveConversationId] = React.useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [taskSheetOpen, setTaskSheetOpen] = React.useState(false);
  const [selectedTaskAction, setSelectedTaskAction] = React.useState<RecommendedAction | null>(null);
  const [isSending, setIsSending] = React.useState(false);

  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // Fetch list of conversations for current active client
  const fetchConversations = React.useCallback(
    async (targetClientId: string, preferredConvId?: string | null) => {
      try {
        const res = await fetch(`/api/seo/manager/conversations?clientId=${targetClientId}`);
        if (!res.ok) return;
        const json = await res.json();
        const items: ConversationHistoryItem[] = json.data || [];
        setConversations(items);

        // Reconcile active conversation selection
        if (preferredConvId && items.some((c) => c.id === preferredConvId)) {
          setActiveConversationId(preferredConvId);
        } else if (!activeConversationId && items.length > 0 && preferredConvId !== null) {
          setActiveConversationId(items[0].id);
        }
      } catch {
        // Safe fallback
      }
    },
    [activeConversationId]
  );

  // 1. Client isolation & switching: reload history when clientId changes
  React.useEffect(() => {
    let cancelled = false;

    async function initClientConversations() {
      if (!clientId) {
        setConversations([]);
        setActiveConversationId(null);
        return;
      }

      try {
        const res = await fetch(`/api/seo/manager/conversations?clientId=${clientId}`);
        if (!res.ok || cancelled) return;
        const json = await res.json();
        if (cancelled) return;

        const items: ConversationHistoryItem[] = json.data || [];
        setConversations(items);

        const paramConvId = searchParams.get("c");
        if (paramConvId && items.some((c) => c.id === paramConvId)) {
          setActiveConversationId(paramConvId);
        } else if (items.length > 0) {
          setActiveConversationId(items[0].id);
        } else {
          setActiveConversationId(null);
        }
      } catch {
        // Safe fallback
      }
    }

    initClientConversations();
    return () => {
      cancelled = true;
    };
  }, [clientId, searchParams]);

  // 2. Fetch messages for active conversation if not loaded
  React.useEffect(() => {
    if (!clientId || !activeConversationId) return;

    let cancelled = false;
    async function loadConversationDetail() {
      try {
        const res = await fetch(
          `/api/seo/manager/conversations/${activeConversationId}?clientId=${clientId}`
        );
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;

        if (json.data && Array.isArray(json.data.messages)) {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === activeConversationId
                ? { ...c, messages: json.data.messages }
                : c
            )
          );
        }
      } catch {
        // Safe ignore
      }
    }

    const current = conversations.find((c) => c.id === activeConversationId);
    if (current && current.messages.length === 0) {
      loadConversationDetail();
    }

    return () => {
      cancelled = true;
    };
  }, [activeConversationId, clientId, conversations]);

  // Active conversation object
  const activeConversation = React.useMemo(() => {
    if (!activeConversationId) return null;
    return conversations.find((c) => c.id === activeConversationId) || null;
  }, [conversations, activeConversationId]);

  // Auto-scroll to bottom of conversation whenever messages update
  React.useEffect(() => {
    if (activeConversation) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeConversation]);

  // Handle new conversation
  const handleNewConversation = () => {
    setActiveConversationId(null);
    router.replace("/manager");
    showToast({
      title: "New conversation",
      description: "Started a fresh SEO investigation canvas.",
      type: "info",
    });
  };

  // Handle sending a message
  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending || !clientId) return;

    const timestamp = formatTime(new Date());
    const userMsgId = `usr-${Date.now()}`;
    const tempMgrMsgId = `mgr-${Date.now()}`;

    const newUserMessage: ManagerMessageData = {
      id: userMsgId,
      role: "user",
      content: trimmed,
      timestamp,
    };

    const tempManagerMessage: ManagerMessageData = {
      id: tempMgrMsgId,
      role: "manager",
      content: `Analyzing ${clientName}'s SEO signals for "${trimmed}"...`,
      timestamp,
      status: "analyzing",
    };

    let convIdToUse = activeConversationId;
    let tempConvCreated = false;

    // Optimistically update conversation state
    if (!convIdToUse) {
      const generatedTempConvId = crypto.randomUUID();
      convIdToUse = generatedTempConvId;
      tempConvCreated = true;

      const newTitle = trimmed.length > 36 ? `${trimmed.slice(0, 36)}...` : trimmed;
      const optimisticConv: ConversationHistoryItem = {
        id: generatedTempConvId,
        clientId,
        clientName,
        title: newTitle,
        timestamp,
        group: "TODAY",
        messages: [newUserMessage, tempManagerMessage],
      };

      setConversations((prev) => [optimisticConv, ...prev]);
      setActiveConversationId(generatedTempConvId);
    } else {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convIdToUse) return c;
          return {
            ...c,
            messages: [...c.messages, newUserMessage, tempManagerMessage],
          };
        })
      );
    }

    setIsSending(true);

    try {
      const res = await fetch("/api/seo/manager", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          message: trimmed,
          conversation_id: tempConvCreated ? undefined : convIdToUse,
        }),
      });

      const json = await res.json().catch(() => ({}));

      if (res.ok && json.ok && json.data) {
        const normalized: NormalizedManagerOutput = json.data;
        const resolvedConvId = normalized.conversation_id || convIdToUse;

        const resolvedManagerMessage: ManagerMessageData = {
          id: `mgr-${Date.now()}`,
          role: "manager",
          content:
            normalized.answer ||
            (normalized.status === "no-data"
              ? "No reliable SEO data was available for this question yet."
              : ""),
          timestamp: formatTime(new Date()),
          status: normalized.status,
          sources: normalized.sources,
          freshnessLabel: normalized.sources?.[0]?.freshness,
          recommendedAction:
            normalized.recommended_action &&
            typeof normalized.recommended_action === "object" &&
            "title" in normalized.recommended_action &&
            normalized.recommended_action.title
              ? {
                  id: normalized.recommended_action.id || `rec-${Date.now()}`,
                  priority: normalized.recommended_action.priority || "HIGH",
                  title: normalized.recommended_action.title,
                  description: normalized.recommended_action.description || "",
                  relatedEntity:
                    normalized.recommended_action.related_entity ||
                    "Organic Search Optimization",
                  actionHref:
                    normalized.recommended_action.action_href || "/products",
                  impact: normalized.recommended_action.impact,
                }
              : undefined,
          resultBlocks: normalized.result_blocks,
          actionLinks: normalized.links,
          errorMessage:
            normalized.status === "failed" ? normalized.answer : undefined,
        };

        setConversations((prev) =>
          prev.map((c) => {
            if (c.id === convIdToUse) {
              return {
                ...c,
                id: resolvedConvId,
                messages: c.messages.map((m) =>
                  m.id === tempMgrMsgId ? resolvedManagerMessage : m
                ),
              };
            }
            return c;
          })
        );

        setActiveConversationId(resolvedConvId);
        router.replace(`/manager?c=${resolvedConvId}`);
        fetchConversations(clientId, resolvedConvId);
      } else {
        const errorMsg =
          json?.error?.message ||
          "The SEO Manager could not complete this request.";

        setConversations((prev) =>
          prev.map((c) => {
            if (c.id === convIdToUse) {
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === tempMgrMsgId
                    ? {
                        ...m,
                        status: "failed",
                        content: errorMsg,
                        errorMessage: errorMsg,
                      }
                    : m
                ),
              };
            }
            return c;
          })
        );

        showToast({
          title: "Manager request failed",
          description: errorMsg,
          type: "error",
        });
      }
    } catch {
      const networkError =
        "Network connection failed. Please check connectivity and try again.";
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === convIdToUse) {
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === tempMgrMsgId
                  ? {
                      ...m,
                      status: "failed",
                      content: networkError,
                      errorMessage: networkError,
                    }
                  : m
              ),
            };
          }
          return c;
        })
      );
      showToast({
        title: "Connection error",
        description: networkError,
        type: "error",
      });
    } finally {
      setIsSending(false);
    }
  };

  // Handle retry of a failed message
  const handleRetry = (messageId: string) => {
    if (!activeConversation || isSending) return;

    const msgs = activeConversation.messages;
    const failedIdx = msgs.findIndex((m) => m.id === messageId);
    if (failedIdx > 0) {
      const userMsg = msgs[failedIdx - 1];
      if (userMsg && userMsg.role === "user") {
        // Remove the failed message and resend
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== activeConversationId) return c;
            return {
              ...c,
              messages: c.messages.filter((m) => m.id !== messageId),
            };
          })
        );
        handleSendMessage(userMsg.content);
      }
    }
  };

  // Handle task sheet open
  const handleOpenCreateTask = (action: RecommendedAction) => {
    setSelectedTaskAction(action);
    setTaskSheetOpen(true);
  };

  // Handle conversation deletion
  const handleDeleteConversation = async (id: string) => {
    if (!clientId) return;
    try {
      await fetch(`/api/seo/manager/conversations/${id}?clientId=${clientId}`, {
        method: "DELETE",
      });
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
        router.replace("/manager");
      }
    } catch {
      // Safe ignore
    }
  };

  // Handle conversation rename
  const handleRenameConversation = async (id: string, newTitle: string) => {
    if (!clientId) return;
    try {
      await fetch(`/api/seo/manager/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: clientId, title: newTitle }),
      });
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
      );
    } catch {
      // Safe ignore
    }
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-5.5rem)] sm:h-[calc(100dvh-6.5rem)] lg:h-[calc(100dvh-7.5rem)] overflow-hidden">
      {/* 1. SEO Manager Header (Fixed at top of workspace) */}
      <div className="shrink-0 pb-3">
        <ManagerHeader
          clientName={clientName}
          onOpenHistory={() => setHistoryOpen(true)}
          onNewConversation={handleNewConversation}
        />
      </div>

      {/* 2. Conversation Scroll Area (Flex 1, inner scroll only) */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto pt-2 pb-6 space-y-6 scroll-smooth"
      >
        {!activeConversation || activeConversation.messages.length === 0 ? (
          /* Modern Minimal Empty State */
          <div className="flex min-h-full items-center justify-center py-6">
            <div className={MANAGER_CONTENT_COLUMN}>
              <ManagerEmptyState
                clientName={clientName}
                onSendMessage={handleSendMessage}
              />
            </div>
          </div>
        ) : (
          /* Active Conversation Document Flow */
          <div className={MANAGER_CONTENT_COLUMN}>
            <div className="space-y-8">
              {activeConversation.messages.map((msg) => (
                <div key={msg.id}>
                  {msg.role === "user" ? (
                    <UserQuery
                      content={msg.content}
                      timestamp={msg.timestamp}
                    />
                  ) : (
                    <ManagerResponse
                      message={msg}
                      clientName={clientName}
                      onCreateTask={handleOpenCreateTask}
                      onFollowUpClick={handleSendMessage}
                      onRetry={handleRetry}
                    />
                  )}
                </div>
              ))}
              {/* Auto-scroll target anchor to guarantee last response is visible above composer */}
              <div ref={messagesEndRef} className="h-2" />
            </div>
          </div>
        )}
      </div>

      {/* 3. Sticky Bottom Composer Area (Exact same centered column) */}
      <div className="shrink-0 w-full pt-2 pb-1 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent dark:from-slate-950 dark:via-slate-950">
        <div className={MANAGER_CONTENT_COLUMN}>
          <ManagerComposer
            clientName={clientName}
            onSendMessage={handleSendMessage}
            isLoading={isSending}
            isLarge={false}
          />
        </div>
      </div>

      {/* History Slide-over Drawer */}
      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId || ""}
        onSelectConversation={(id) => {
          setActiveConversationId(id);
          router.replace(`/manager?c=${id}`);
          setHistoryOpen(false);
        }}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
      />

      {/* Non-blocking Create Task Sheet */}
      <CreateTaskSheet
        open={taskSheetOpen}
        onClose={() => setTaskSheetOpen(false)}
        initialAction={selectedTaskAction}
        clientId={clientId || undefined}
        onTaskCreated={() => {
          // Task created feedback preserved
        }}
      />
    </div>
  );
}

export default function SeoManagerPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs font-mono text-slate-400">
          Loading SEO Manager...
        </div>
      }
    >
      <SeoManagerContent />
    </React.Suspense>
  );
}
