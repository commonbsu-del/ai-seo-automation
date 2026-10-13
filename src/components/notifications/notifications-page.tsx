"use client";

import * as React from "react";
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
  ExternalLink,
  Loader2,
  RefreshCw,
  Archive,
  Check,
  Filter,
} from "lucide-react";
import { useActiveClient } from "@/contexts/client-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/components/layout/notification-bell";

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
    return new Date(isoString).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function getEventIcon(type: string, severity: string) {
  if (type.includes("ranking") && (type.includes("declined") || severity === "warning")) {
    return <TrendingDown className="h-4 w-4 text-amber-500" />;
  }
  if (type.includes("ranking")) {
    return <TrendingUp className="h-4 w-4 text-emerald-500" />;
  }
  if (type.includes("product")) {
    return <Package className="h-4 w-4 text-indigo-500" />;
  }
  if (type.includes("competitor")) {
    return <Users className="h-4 w-4 text-cyan-500" />;
  }
  if (type.includes("report")) {
    return <FileText className="h-4 w-4 text-blue-500" />;
  }
  if (severity === "critical") {
    return <AlertCircle className="h-4 w-4 text-rose-500" />;
  }
  if (severity === "warning") {
    return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  }
  if (severity === "success") {
    return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  }
  return <Bell className="h-4 w-4 text-blue-500" />;
}

export function NotificationsPageContent() {
  const { activeClient } = useActiveClient();
  const clientId = activeClient?.id;
  const router = useRouter();

  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = React.useState<number>(0);
  const [hasMore, setHasMore] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = React.useState<"all" | "unread" | "read">("all");
  const [severityFilter, setSeverityFilter] = React.useState<string>("all");
  const [isMarkingAllRead, setIsMarkingAllRead] = React.useState(false);

  // Load notifications
  const fetchNotifications = React.useCallback(
    async (pageNum: number, isInitial = false) => {
      if (!clientId) return;

      if (isInitial) {
        setIsLoading(true);
        setError(null);
      } else {
        setIsLoadingMore(true);
      }

      try {
        const query = new URLSearchParams({
          clientId,
          page: String(pageNum),
          limit: "20",
          filter: statusFilter,
        });
        if (severityFilter !== "all") {
          query.set("severity", severityFilter);
        }

        const res = await fetch(`/api/seo/notifications?${query.toString()}`);
        if (!res.ok) {
          throw new Error(`Failed to load notifications: HTTP ${res.status}`);
        }

        const json = await res.json();
        const incoming: NotificationItem[] = json.notifications || [];

        if (isInitial || pageNum === 1) {
          setNotifications(incoming);
        } else {
          setNotifications((prev) => {
            const existingIds = new Set(prev.map((n) => n.id));
            const fresh = incoming.filter((n) => !existingIds.has(n.id));
            return [...prev, ...fresh];
          });
        }

        setUnreadCount(json.unread_count || 0);
        setHasMore(Boolean(json.has_more));
        setPage(pageNum);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unable to load notifications.";
        setError(msg);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [clientId, statusFilter, severityFilter]
  );

  // Reset and fetch when client or filters change
  React.useEffect(() => {
    setNotifications([]);
    setPage(1);
    fetchNotifications(1, true);
  }, [clientId, statusFilter, severityFilter, fetchNotifications]);

  const handleMarkAsRead = async (notificationId: string, currentReadState: boolean) => {
    if (!clientId) return;

    const nextReadState = !currentReadState;
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              isRead: nextReadState,
              status: nextReadState ? ("read" as const) : ("unread" as const),
            }
          : n
      )
    );
    setUnreadCount((c) => Math.max(0, nextReadState ? c - 1 : c + 1));

    try {
      await fetch(`/api/seo/notifications/${notificationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, is_read: nextReadState }),
      });
    } catch {
      // Revert on failure
      fetchNotifications(page);
    }
  };

  const handleDismiss = async (notificationId: string) => {
    if (!clientId) return;

    const target = notifications.find((n) => n.id === notificationId);
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    if (target && !target.isRead) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }

    try {
      await fetch(`/api/seo/notifications/${notificationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, is_dismissed: true }),
      });
    } catch {
      fetchNotifications(page);
    }
  };

  const handleMarkAllRead = async () => {
    if (!clientId || unreadCount === 0 || isMarkingAllRead) return;

    setIsMarkingAllRead(true);
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true, status: "read" as const }))
    );
    setUnreadCount(0);

    try {
      await fetch("/api/seo/notifications/mark-all-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId }),
      });
    } catch {
      fetchNotifications(1, true);
    } finally {
      setIsMarkingAllRead(false);
    }
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      handleMarkAsRead(item.id, false);
    }
    if (item.actionUrl) {
      router.push(item.actionUrl);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge variant="info" className="text-xs px-2 py-0.5 font-semibold">
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Automated alerts, ranking shifts, and scheduled workflow event history for{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {activeClient?.name || "current client"}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={isMarkingAllRead}
              leftIcon={
                isMarkingAllRead ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="h-3.5 w-3.5 text-blue-600" />
                )
              }
            >
              Mark all as read
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchNotifications(1, true)}
            disabled={isLoading}
            aria-label="Refresh notifications"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(["all", "unread", "read"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors",
                statusFilter === tab
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
          </select>
        </div>
      </div>

      {/* Notification List Container */}
      <div className="space-y-2">
        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs animate-pulse dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3.5 w-3/4 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-6 text-center dark:border-rose-950 dark:bg-rose-950/20">
            <AlertCircle className="mx-auto h-7 w-7 text-rose-500 mb-2" />
            <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
              Unable to load notifications.
            </h3>
            <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchNotifications(1, true)}
              className="mt-4"
            >
              Try again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && notifications.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 mb-3">
              <Bell className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              No notifications yet
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Updates from your scheduled SEO automations and background jobs will appear here.
            </p>
          </div>
        )}

        {/* Notification Cards */}
        {!isLoading &&
          !error &&
          notifications.map((item) => {
            const icon = getEventIcon(item.type, item.severity);

            return (
              <div
                key={item.id}
                className={cn(
                  "group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 transition-all shadow-xs",
                  !item.isRead
                    ? "border-blue-200 bg-blue-50/30 dark:border-blue-900/40 dark:bg-blue-950/20"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700"
                )}
              >
                {/* Left Side: Icon & Details */}
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {/* Severity/Type Icon */}
                  <div
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                      item.severity === "critical"
                        ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/60"
                        : item.severity === "warning"
                        ? "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900 dark:bg-amber-950/60"
                        : item.severity === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900 dark:bg-emerald-950/60"
                        : "border-blue-100 bg-blue-50 text-blue-600 dark:border-blue-900 dark:bg-blue-950/60"
                    )}
                  >
                    {icon}
                  </div>

                  {/* Body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.isRead && (
                        <span
                          className="h-2 w-2 rounded-full bg-blue-600 shrink-0"
                          title="Unread"
                        />
                      )}
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                      {item.sourceWorkflow && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {item.sourceWorkflow}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.message}
                    </p>

                    {item.relatedEntityType && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 capitalize">
                          Entity: {item.relatedEntityType.replace("_", " ")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Actions */}
                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0 pt-2 sm:pt-0">
                  {item.actionUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleNotificationClick(item)}
                      className="text-xs h-7 px-2.5"
                      rightIcon={<ExternalLink className="h-3 w-3" />}
                    >
                      View
                    </Button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(item.id, item.isRead)}
                    aria-label={item.isRead ? "Mark as unread" : "Mark as read"}
                    title={item.isRead ? "Mark as unread" : "Mark as read"}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Check
                      className={cn(
                        "h-3.5 w-3.5",
                        item.isRead ? "text-slate-400" : "text-blue-600 dark:text-blue-400"
                      )}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDismiss(item.id)}
                    aria-label="Dismiss notification"
                    title="Dismiss"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

        {/* Load More Button */}
        {hasMore && !isLoading && (
          <div className="pt-4 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchNotifications(page + 1, false)}
              disabled={isLoadingMore}
              leftIcon={
                isLoadingMore ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : undefined
              }
            >
              {isLoadingMore ? "Loading..." : "Load more notifications"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
