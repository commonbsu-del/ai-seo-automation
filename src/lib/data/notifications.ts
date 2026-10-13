import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type NotificationSeverity = "info" | "success" | "warning" | "critical";

export interface FormattedNotification {
  id: string;
  clientId: string;
  type: string;
  title: string;
  message: string;
  severity: NotificationSeverity;
  status: "unread" | "read" | "dismissed";
  isRead: boolean;
  isDismissed: boolean;
  actionUrl: string | null;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  sourceWorkflow: string;
  sourceRunId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  readAt: string | null;
}

export interface GetNotificationsParams {
  clientId: string;
  userId?: string;
  page?: number;
  pageSize?: number;
  filter?: "all" | "unread" | "read";
  type?: string;
  severity?: NotificationSeverity;
}

export interface GetNotificationsResult {
  notifications: FormattedNotification[];
  unreadCount: number;
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface CreateNotificationParams {
  clientId: string;
  notificationType: string;
  title: string;
  message: string;
  severity?: NotificationSeverity;
  sourceWorkflow: string;
  sourceRunId?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  actionUrl?: string;
  fingerprint?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Maps raw database priority / severity to standard UI severity.
 */
function normalizeSeverity(priority: string | null, severity: string | null): NotificationSeverity {
  const s = (severity || priority || "").toLowerCase();
  if (s === "critical") return "critical";
  if (s === "warning" || s === "high") return "warning";
  if (s === "success" || s === "medium") return "success";
  return "info";
}

/**
 * Normalizes internal navigation routes to prevent open redirects.
 */
export function sanitizeActionUrl(rawUrl: string | null | undefined, type: string, relatedId?: string | null): string | null {
  if (rawUrl && typeof rawUrl === "string") {
    const trimmed = rawUrl.trim();
    // Only allow relative paths starting with /
    if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("javascript:") && !trimmed.includes("data:")) {
      return trimmed;
    }
  }

  // Fallback route mapping based on logical event type
  const t = (type || "").toLowerCase();
  if (t.includes("ranking") || t.includes("keyword")) {
    return "/rankings";
  }
  if (t.includes("product")) {
    return relatedId ? `/products/${relatedId}` : "/products";
  }
  if (t.includes("competitor")) {
    return relatedId ? `/competitors/${relatedId}` : "/competitors";
  }
  if (t.includes("report")) {
    return relatedId ? `/reports/${relatedId}` : "/reports";
  }
  if (t.includes("automation") || t.includes("failed") || t.includes("action")) {
    return "/integrations";
  }
  return "/dashboard";
}

/**
 * Generates a deterministic deduplication fingerprint if not explicitly provided.
 */
export function generateNotificationFingerprint(params: {
  clientId: string;
  notificationType: string;
  sourceWorkflow?: string;
  sourceRunId?: string;
  relatedEntityId?: string;
  title?: string;
}): string {
  const parts = [
    params.clientId,
    params.notificationType,
    params.sourceWorkflow || "unknown",
    params.sourceRunId || "",
    params.relatedEntityId || "",
  ].filter(Boolean);

  return parts.join(":");
}

/**
 * Fetches notifications for a client, merging per-user read/dismiss state if userId is provided.
 */
export async function getNotifications(params: GetNotificationsParams): Promise<GetNotificationsResult> {
  const admin = createAdminClient();
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
  const offset = (page - 1) * pageSize;

  // 1. Fetch user states for this client if userId is present
  const userStatesMap = new Map<string, { is_read: boolean; is_dismissed: boolean; read_at: string | null }>();
  if (params.userId) {
    const { data: userStates } = await admin
      .from("seo_notification_user_states")
      .select("notification_id, is_read, is_dismissed, read_at")
      .eq("client_id", params.clientId)
      .eq("user_id", params.userId);

    if (userStates) {
      userStates.forEach((us) => {
        userStatesMap.set(us.notification_id, {
          is_read: us.is_read,
          is_dismissed: us.is_dismissed,
          read_at: us.read_at,
        });
      });
    }
  }

  // 2. Base query on seo_manager_notifications
  let query = admin
    .from("seo_manager_notifications")
    .select("*", { count: "exact" })
    .eq("client_id", params.clientId)
    .order("created_at", { ascending: false });

  if (params.type) {
    query = query.eq("notification_type", params.type);
  }

  if (params.severity) {
    query = query.or(`severity.eq.${params.severity},priority.eq.${params.severity}`);
  }

  // We fetch a larger candidate batch if user filtering is active to account for per-user dismissal
  const fetchLimit = offset + pageSize + 50;
  const { data: rawRows, count: totalCount, error } = await query.range(0, fetchLimit);

  if (error || !rawRows) {
    throw new Error(`Failed to load notifications: ${error?.message || "Unknown database error"}`);
  }

  // 3. Map rows to formatted notifications and apply user state
  const formattedAll: FormattedNotification[] = [];
  let unreadCounter = 0;

  for (const row of rawRows) {
    const userState = userStatesMap.get(row.id);
    const isDismissed = userState ? userState.is_dismissed : (params.userId ? false : row.status === "dismissed");
    
    // Per-user read state takes strict precedence. If a specific user is requesting and has no record, it is unread for them.
    const isRead = userState ? userState.is_read : (params.userId ? false : (row.status === "read" || Boolean(row.read_at)));
    const effectiveStatus: "unread" | "read" | "dismissed" = isDismissed ? "dismissed" : isRead ? "read" : "unread";

    if (!isDismissed && !isRead) {
      unreadCounter++;
    }

    // Skip dismissed items from default view unless specifically requested
    if (isDismissed) {
      continue;
    }

    if (params.filter === "unread" && isRead) {
      continue;
    }
    if (params.filter === "read" && !isRead) {
      continue;
    }

    const evidence = (row.evidence && typeof row.evidence === "object" ? row.evidence : {}) as Record<string, unknown>;
    const severity = normalizeSeverity(row.priority, row.severity);
    const actionUrl = sanitizeActionUrl(row.entity_url, row.notification_type, row.related_entity_id || row.entity_label);

    formattedAll.push({
      id: row.id,
      clientId: row.client_id,
      type: row.notification_type,
      title: row.title,
      message: row.summary || row.title,
      severity,
      status: effectiveStatus,
      isRead,
      isDismissed,
      actionUrl,
      relatedEntityType: row.entity_type,
      relatedEntityId: row.related_entity_id || row.entity_label,
      sourceWorkflow: String(evidence.source_workflow || row.source_agent || "n8n"),
      sourceRunId: evidence.source_run_id ? String(evidence.source_run_id) : null,
      metadata: evidence,
      createdAt: row.created_at,
      readAt: userState?.read_at || row.read_at,
    });
  }

  // 4. Paginate formatted results
  const pagedList = formattedAll.slice(offset, offset + pageSize);
  const total = totalCount || formattedAll.length;
  const hasMore = offset + pageSize < formattedAll.length;

  return {
    notifications: pagedList,
    unreadCount: unreadCounter,
    total,
    page,
    pageSize,
    hasMore,
  };
}

/**
 * Returns accurate unread count for an authenticated client and user.
 */
export async function getUnreadNotificationCount(clientId: string, userId?: string): Promise<number> {
  const result = await getNotifications({
    clientId,
    userId,
    page: 1,
    pageSize: 1,
    filter: "unread",
  });
  return result.unreadCount;
}

/**
 * Marks a single notification as read or unread for the current user.
 */
export async function markNotificationRead(params: {
  notificationId: string;
  clientId: string;
  userId?: string;
  read?: boolean;
}): Promise<{ success: boolean; isRead: boolean }> {
  const admin = createAdminClient();
  const isRead = params.read !== undefined ? params.read : true;
  const now = new Date().toISOString();

  // 1. If userId is provided, record in per-user state table
  if (params.userId) {
    await admin
      .from("seo_notification_user_states")
      .upsert(
        {
          notification_id: params.notificationId,
          user_id: params.userId,
          client_id: params.clientId,
          is_read: isRead,
          read_at: isRead ? now : now,
          updated_at: now,
        },
        { onConflict: "notification_id,user_id" }
      );
  } else {
    // 2. Only update canonical row when operating at system level
    await admin
      .from("seo_manager_notifications")
      .update({
        status: isRead ? "read" : "unread",
        read_at: isRead ? now : null,
        updated_at: now,
      })
      .eq("id", params.notificationId)
      .eq("client_id", params.clientId);
  }

  return { success: true, isRead };
}

/**
 * Marks all notifications for a client as read for the current user.
 */
export async function markAllNotificationsRead(params: {
  clientId: string;
  userId?: string;
}): Promise<{ success: boolean; updatedCount: number }> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  // Find all unread notifications for this client
  const { data: unreadRows } = await admin
    .from("seo_manager_notifications")
    .select("id")
    .eq("client_id", params.clientId)
    .neq("status", "dismissed");

  if (!unreadRows || unreadRows.length === 0) {
    return { success: true, updatedCount: 0 };
  }

  if (params.userId) {
    const upsertRows = unreadRows.map((r) => ({
      notification_id: r.id,
      user_id: params.userId!,
      client_id: params.clientId,
      is_read: true,
      read_at: now,
      updated_at: now,
    }));

    await admin
      .from("seo_notification_user_states")
      .upsert(upsertRows, { onConflict: "notification_id,user_id" });
  }

  // Update canonical rows
  await admin
    .from("seo_manager_notifications")
    .update({
      status: "read",
      read_at: now,
      updated_at: now,
    })
    .eq("client_id", params.clientId)
    .eq("status", "unread");

  return { success: true, updatedCount: unreadRows.length };
}

/**
 * Dismisses/archives a notification for the current user.
 */
export async function dismissNotification(params: {
  notificationId: string;
  clientId: string;
  userId?: string;
}): Promise<{ success: boolean }> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  if (params.userId) {
    await admin
      .from("seo_notification_user_states")
      .upsert(
        {
          notification_id: params.notificationId,
          user_id: params.userId,
          client_id: params.clientId,
          is_dismissed: true,
          dismissed_at: now,
          updated_at: now,
        },
        { onConflict: "notification_id,user_id" }
      );
  } else {
    await admin
      .from("seo_manager_notifications")
      .update({
        status: "dismissed",
        dismissed_at: now,
        updated_at: now,
      })
      .eq("id", params.notificationId)
      .eq("client_id", params.clientId);
  }

  return { success: true };
}

/**
 * Creates a notification event from a trusted background producer (n8n or agent runner).
 * Idempotently handles duplicates using the deterministic fingerprint unique constraint.
 */
export async function createNotification(params: CreateNotificationParams): Promise<{
  success: boolean;
  notificationId?: string;
  duplicate?: boolean;
}> {
  const admin = createAdminClient();

  const fingerprint = params.fingerprint || generateNotificationFingerprint(params);
  const severity = params.severity || "info";
  const priority = severity === "critical" ? "critical" : severity === "warning" ? "high" : severity === "success" ? "medium" : "low";

  const evidence = {
    ...(params.metadata || {}),
    source_workflow: params.sourceWorkflow,
    source_run_id: params.sourceRunId || null,
  };

  const actionUrl = sanitizeActionUrl(params.actionUrl, params.notificationType, params.relatedEntityId);

  const { data, error } = await admin
    .from("seo_manager_notifications")
    .upsert(
      {
        client_id: params.clientId,
        notification_type: params.notificationType,
        title: params.title,
        summary: params.message,
        priority,
        severity,
        status: "unread",
        source_agent: params.sourceWorkflow,
        entity_type: params.relatedEntityType || null,
        entity_label: params.relatedEntityId || null,
        related_entity_id: params.relatedEntityId || null,
        entity_url: actionUrl,
        evidence,
        fingerprint,
        detected_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "client_id,fingerprint" }
    )
    .select("id")
    .single();

  if (error) {
    // Check if error is unique constraint collision (idempotency caught)
    if (error.code === "23505" || error.message.includes("unique")) {
      return { success: true, duplicate: true };
    }
    throw new Error(`Failed to insert notification: ${error.message}`);
  }

  return { success: true, notificationId: data.id, duplicate: false };
}
