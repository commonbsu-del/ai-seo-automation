"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  TrendingUp,
  TrendingDown,
  Package,
  Users,
  FileText,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  X,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useActiveClient } from "@/contexts/client-context";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  clientId: string;
  type: string;
  title: string;
  message: string;
  severity: "info" | "success" | "warning" | "critical";
  status: "unread" | "read" | "dismissed";
  isRead: boolean;
  isDismissed: boolean;
  actionUrl: string | null;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  sourceWorkflow: string;
  sourceRunId: string | null;
  createdAt: string;
  readAt: string | null;
}

function formatRelativeTime(isoString: string): string {
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(isoString).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function getNotificationIcon(type: string, severity: string) {
  const t = (type || "").toLowerCase();
  if (t.includes("declined") || severity === "critical") {
    return <TrendingDown className="h-4 w-4 text-rose-500 shrink-0" />;
  }
  if (t.includes("improved") || severity === "success") {
    return <TrendingUp className="h-4 w-4 text-emerald-500 shrink-0" />;
  }
  if (t.includes("product")) {
    return <Package className="h-4 w-4 text-indigo-500 shrink-0" />;
  }
  if (t.includes("competitor")) {
    return <Users className="h-4 w-4 text-amber-500 shrink-0" />;
  }
  if (t.includes("report")) {
    return <FileText className="h-4 w-4 text-blue-500 shrink-0" />;
  }
  if (t.includes("failed") || t.includes("issue")) {
    return <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />;
  }
  if (severity === "warning") {
    return <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />;
  }
  return <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0" />;
}

export function NotificationBell() {
  const router = useRouter();
  const { activeClient } = useActiveClient();
  const clientId = activeClient?.id;

  const [isOpen, setIsOpen] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"all" | "unread">("all");

  const panelRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  // 1. Fetch unread count for badge
  const fetchUnreadCount = React.useCallback(async () => {
    if (!clientId) return;
    try {
      const res = await fetch(`/api/seo/notifications/unread-count?client_id=${clientId}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.ok && json.data) {
          setUnreadCount(json.data.unread_count || 0);
        }
      }
    } catch {
      // Non-fatal background fetch
    }
  }, [clientId]);

  // 2. Fetch full dropdown notifications
  const fetchNotifications = React.useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    setHasError(false);
    try {
      const filterParam = activeTab === "unread" ? "&filter=unread" : "";
      const res = await fetch(`/api/seo/notifications?client_id=${clientId}&pageSize=10${filterParam}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load notifications");
      const json = await res.json();
      if (json.ok && json.data) {
        setNotifications(json.data.notifications || []);
        setUnreadCount(json.data.unread_count || 0);
      } else {
        throw new Error(json.error?.message || "Failed to load notifications");
      }
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [clientId, activeTab]);

  // Client switch reset
  React.useEffect(() => {
    setNotifications([]);
    setUnreadCount(0);
    setIsOpen(false);
    if (clientId) {
      fetchUnreadCount();
    }
  }, [clientId, fetchUnreadCount]);

  // Poll unread count at safe interval (45s)
  React.useEffect(() => {
    if (!clientId) return;
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 45000);
    return () => clearInterval(interval);
  }, [clientId, fetchUnreadCount]);

  // Fetch notifications when panel opens or tab changes
  React.useEffect(() => {
    if (isOpen && clientId) {
      fetchNotifications();
    }
  }, [isOpen, clientId, fetchNotifications]);

  // Handle escape & outside click
  React.useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Action: Mark single read
  const handleMarkRead = async (e: React.MouseEvent, item: NotificationItem) => {
    e.stopPropagation();
    if (!clientId) return;

    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, isRead: true, status: "read" } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));

    try {
      await fetch(`/api/seo/notifications/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: clientId, action: "mark_read" }),
      });
    } catch {
      // Re-fetch on error
      fetchUnreadCount();
    }
  };

  // Action: Dismiss single
  const handleDismiss = async (e: React.MouseEvent, item: NotificationItem) => {
    e.stopPropagation();
    if (!clientId) return;

    setNotifications((prev) => prev.filter((n) => n.id !== item.id));
    if (!item.isRead) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }

    try {
      await fetch(`/api/seo/notifications/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: clientId, action: "dismiss" }),
      });
    } catch {
      fetchUnreadCount();
    }
  };

  // Action: Mark all read
  const handleMarkAllRead = async () => {
    if (!clientId) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, status: "read" })));
    setUnreadCount(0);

    try {
      await fetch("/api/seo/notifications/mark-all-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: clientId }),
      });
    } catch {
      fetchUnreadCount();
    }
  };

  // Action: Click notification card
  const handleItemClick = async (item: NotificationItem) => {
    if (!item.isRead && clientId) {
      handleMarkRead({ stopPropagation: () => {} } as React.MouseEvent, item);
    }
    setIsOpen(false);
    if (item.actionUrl) {
      router.push(item.actionUrl);
    }
  };

  return (
    <div className="relative inline-block text-left">
      {/* Bell Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-100",
          isOpen && "bg-slate-100 border-slate-300 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100"
        )}
      >
        <Bell className="h-3.5 w-3.5" />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white ring-2 ring-white dark:ring-slate-900"
            data-testid="notification-unread-badge"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Panel */}
      {isOpen && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Notifications panel"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200/80 bg-white/95 shadow-xl backdrop-blur-md z-50 overflow-hidden dark:border-slate-800 dark:bg-slate-900/95 transition-all animate-in fade-in-50 zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50/50 px-3 py-1.5 dark:border-slate-800/80 dark:bg-slate-950/40 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors",
                activeTab === "all"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("unread")}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors",
                activeTab === "unread"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              Unread {unreadCount > 0 ? `(${unreadCount})` : ""}
            </button>
          </div>

          {/* List Content */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                <span className="text-xs">Loading updates...</span>
              </div>
            ) : hasError ? (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                <AlertTriangle className="h-6 w-6 text-amber-500 mb-1" />
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Unable to load notifications.
                </p>
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-2 text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="h-3 w-3" /> Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <div className="rounded-full bg-slate-100 p-2.5 dark:bg-slate-800 mb-2">
                  <Bell className="h-4 w-4 text-slate-400" />
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  No notifications yet
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 max-w-[200px]">
                  Updates from your scheduled SEO automations will appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={cn(
                    "group relative flex items-start gap-3 p-3 text-left transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50",
                    !item.isRead && "bg-blue-50/30 dark:bg-blue-950/20"
                  )}
                >
                  {/* Icon */}
                  <div className="mt-0.5 shrink-0">
                    {getNotificationIcon(item.type, item.severity)}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 pr-6">
                    <div className="flex items-center gap-1.5">
                      <p
                        className={cn(
                          "text-xs truncate",
                          item.isRead
                            ? "font-medium text-slate-700 dark:text-slate-300"
                            : "font-semibold text-slate-900 dark:text-slate-100"
                        )}
                      >
                        {item.title}
                      </p>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                      {item.message}
                    </p>

                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                      <span>{formatRelativeTime(item.createdAt)}</span>
                      {item.sourceWorkflow && (
                        <>
                          <span>•</span>
                          <span className="uppercase text-[9px] font-mono tracking-wider text-slate-400">
                            {item.sourceWorkflow}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right actions: Unread dot + Dismiss button */}
                  <div className="absolute right-3 top-3 flex items-center gap-1">
                    {!item.isRead && (
                      <span
                        className="h-2 w-2 rounded-full bg-blue-600 shrink-0"
                        title="Unread"
                      />
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleDismiss(e, item)}
                      title="Dismiss"
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-opacity p-0.5 rounded-sm"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-center dark:border-slate-800/80 dark:bg-slate-950/60">
            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
              View all notifications
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
