"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  INITIAL_CONVERSATIONS,
  type ConversationHistoryItem,
  type ManagerMessageData,
  type RecommendedAction,
} from "@/data/mock-manager";
import { ManagerHeader } from "@/components/manager/manager-header";
import { ManagerEmptyState } from "@/components/manager/manager-empty-state";
import { UserQuery } from "@/components/manager/user-query";
import { ManagerResponse } from "@/components/manager/manager-response";
import { ManagerComposer } from "@/components/manager/manager-composer";
import { HistoryDrawer } from "@/components/manager/history-drawer";
import { CreateTaskSheet } from "@/components/manager/create-task-sheet";
import { useToast } from "@/components/ui/toast";

const MANAGER_CONTENT_COLUMN = "w-full max-w-[930px] mx-auto px-4 sm:px-6";

function SeoManagerContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [conversations, setConversations] = React.useState<ConversationHistoryItem[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = React.useState<string | null>(() => {
    const paramId = searchParams.get("c");
    if (paramId) {
      const found = INITIAL_CONVERSATIONS.find((c) => c.id === paramId);
      if (found) return found.id;
    }
    // Default to Conversation A (Keyword Opportunities) for immediate demonstration, or null for empty
    return INITIAL_CONVERSATIONS[0]?.id || null;
  });

  const clientName = "Wexley";
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [taskSheetOpen, setTaskSheetOpen] = React.useState(false);
  const [selectedTaskAction, setSelectedTaskAction] = React.useState<RecommendedAction | null>(null);
  const [isSimulatingAnalysis, setIsSimulatingAnalysis] = React.useState(false);

  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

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
    showToast({
      title: "New conversation",
      description: "Started a fresh SEO investigation canvas.",
      type: "info",
    });
  };

  // Handle sending a message
  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    const timestamp = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());

    const newUserMessage: ManagerMessageData = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: text,
      timestamp,
    };

    // If starting from empty state, create a new conversation
    if (!activeConversationId) {
      const newConvId = `conv-${Date.now()}`;
      const newConvTitle = text.length > 36 ? `${text.slice(0, 36)}...` : text;

      // Temporary placeholder manager response in analyzing state
      const tempManagerMessage: ManagerMessageData = {
        id: `mgr-${Date.now()}`,
        role: "manager",
        content: `Analyzing ${clientName}'s SEO signals for "${text}"...`,
        timestamp,
        status: "analyzing",
      };

      const newConv: ConversationHistoryItem = {
        id: newConvId,
        clientId: clientName.toLowerCase(),
        clientName,
        title: newConvTitle,
        timestamp,
        group: "TODAY",
        messages: [newUserMessage, tempManagerMessage],
      };

      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConvId);
      setIsSimulatingAnalysis(true);

      // Simulate completion after 1.4 seconds
      setTimeout(() => {
        setIsSimulatingAnalysis(false);
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== newConvId) return c;
            return {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== tempManagerMessage.id) return m;
                return {
                  ...m,
                  status: "completed",
                  content: `Based on telemetric crawl signals and Google Search Console data for ${clientName}, here are the findings for "${text}":\n\n1. Target keyword intent is strongly aligned with your current collection hierarchy.\n2. Three high-impact content optimization signals have been identified.\n3. Competitor pages show slower load times and weaker technical structure on these queries.`,
                  inlineMetrics: [
                    { label: "Target Volume", value: "8.4K", trend: "up" },
                    { label: "Est. Difficulty", value: "19 / 100", trend: "neutral" },
                    { label: "Potential Rank", value: "Top 5", trend: "up" },
                  ],
                  recommendedAction: {
                    id: `rec-${Date.now()}`,
                    priority: "HIGH",
                    title: `Optimize ${clientName} landing structure for "${text.slice(0, 30)}"`,
                    description: `Update on-page headers, internal anchor links, and meta titles to capture unfulfilled commercial search intent.`,
                    relatedEntity: "Organic Search Optimization",
                    actionHref: "/keywords",
                  },
                  sources: [
                    { id: "s-dyn-1", name: "SEO-11 Rank Checker", freshness: "Checked just now", type: "live" },
                    { id: "s-dyn-2", name: "SEO-10 Data Engine", freshness: "Real-time index", type: "live" },
                  ],
                  followUpPrompts: [
                    "Which competitors currently rank for this?",
                    "Generate recommended meta description",
                    "Check mobile page speed for this query",
                  ],
                  actionLinks: [
                    { label: "View in Keywords →", href: "/keywords" },
                    { label: "View in Rankings →", href: "/rankings" },
                  ],
                };
              }),
            };
          })
        );
      }, 1400);

      return;
    }

    // Otherwise append to existing conversation
    const tempManagerMsgId = `mgr-${Date.now()}`;
    const tempManagerMsg: ManagerMessageData = {
      id: tempManagerMsgId,
      role: "manager",
      content: `Investigating ${clientName}'s SEO performance regarding "${text}"...`,
      timestamp,
      status: "analyzing",
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversationId) return c;
        return {
          ...c,
          messages: [...c.messages, newUserMessage, tempManagerMsg],
        };
      })
    );
    setIsSimulatingAnalysis(true);

    setTimeout(() => {
      setIsSimulatingAnalysis(false);
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== activeConversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id !== tempManagerMsgId) return m;
              return {
                ...m,
                status: "completed",
                content: `Analysis complete for "${text}". The telemetry indicates strong opportunity to gain positions by reinforcing the existing canonical hierarchy and adding semantic supporting schema.`,
                inlineMetrics: [
                  { label: "Search Velocity", value: "+14%", trend: "up" },
                  { label: "Confidence", value: "92%", trend: "up" },
                ],
                recommendedAction: {
                  id: `rec-${Date.now()}`,
                  priority: "MEDIUM",
                  title: `Execute semantic optimization for "${text.slice(0, 24)}"`,
                  description: "Align heading tags with current search intent and enrich JSON-LD product data.",
                  relatedEntity: "On-Page SEO",
                  actionHref: "/products",
                },
                sources: [
                  { id: "s-flow-1", name: "SEO-11 Rank Checker", freshness: "Checked 1m ago", type: "fresh" },
                ],
                followUpPrompts: [
                  "Compare with Estre's strategy",
                  "Create SEO task for this",
                ],
              };
            }),
          };
        })
      );
    }, 1200);
  };

  // Handle retry
  const handleRetry = (messageId: string) => {
    if (!activeConversationId) return;

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversationId) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== messageId) return m;
            return {
              ...m,
              status: "analyzing",
              content: "Retrying analysis across SEO telemetry nodes...",
            };
          }),
        };
      })
    );

    setTimeout(() => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== activeConversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id !== messageId) return m;
              return {
                ...m,
                status: "completed",
                content: "Analysis successfully restored. Fresh telemetry from SEO-11 Rank Checker and SEO-13 Competitor Intelligence confirms stable keyword distribution with minor positional volatility.",
              };
            }),
          };
        })
      );
      showToast({
        title: "Analysis restored",
        description: "Fresh telemetry successfully re-evaluated.",
        type: "success",
      });
    }, 1100);
  };

  // Handle task sheet open
  const handleOpenCreateTask = (action: RecommendedAction) => {
    setSelectedTaskAction(action);
    setTaskSheetOpen(true);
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
        {!activeConversation ? (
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
            isLoading={isSimulatingAnalysis}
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
          setHistoryOpen(false);
        }}
        onDeleteConversation={(id) => {
          setConversations((prev) => prev.filter((c) => c.id !== id));
          if (activeConversationId === id) {
            setActiveConversationId(null);
          }
        }}
        onRenameConversation={(id, newTitle) => {
          setConversations((prev) =>
            prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
          );
        }}
      />

      {/* Non-blocking Create Task Sheet */}
      <CreateTaskSheet
        open={taskSheetOpen}
        onClose={() => setTaskSheetOpen(false)}
        initialAction={selectedTaskAction}
        onTaskCreated={() => {
          // Task created feedback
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
