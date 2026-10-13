-- Migration: Phase 17 — Notifications & Scheduled Automation Infrastructure
-- Description: Hardens public.seo_manager_notifications with RLS, grants, deduplication index,
--              and introduces public.seo_notification_user_states for per-user read/dismiss tracking.

-- 1. Extend public.seo_manager_notifications columns if missing
ALTER TABLE public.seo_manager_notifications
  ADD COLUMN IF NOT EXISTS related_entity_id TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS dismissed_at TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS severity TEXT DEFAULT NULL;

-- 2. Update priority constraint to be flexible with severity terms
ALTER TABLE public.seo_manager_notifications
  DROP CONSTRAINT IF EXISTS seo_manager_notifications_priority_check;

ALTER TABLE public.seo_manager_notifications
  ADD CONSTRAINT seo_manager_notifications_priority_check
  CHECK (priority = ANY (ARRAY['critical', 'high', 'medium', 'low', 'info', 'success', 'warning']));

-- 3. Deterministic deduplication index for n8n scheduled workflow retries
CREATE UNIQUE INDEX IF NOT EXISTS idx_seo_notifications_fingerprint
  ON public.seo_manager_notifications (client_id, fingerprint)
  WHERE fingerprint IS NOT NULL;

-- 4. Fast lookup index for client notifications
CREATE INDEX IF NOT EXISTS idx_seo_notifications_client_created
  ON public.seo_manager_notifications (client_id, status, created_at DESC);

-- 5. Create per-user notification state table for multi-user client isolation
CREATE TABLE IF NOT EXISTS public.seo_notification_user_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES public.seo_manager_notifications(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT true,
  read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_dismissed BOOLEAN NOT NULL DEFAULT false,
  dismissed_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_notification_user_state UNIQUE (notification_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_notif_states_lookup
  ON public.seo_notification_user_states (user_id, client_id, is_read, is_dismissed);

-- 6. Grant table permissions
GRANT ALL ON public.seo_manager_notifications TO service_role, postgres;
GRANT SELECT, UPDATE ON public.seo_manager_notifications TO authenticated;

GRANT ALL ON public.seo_notification_user_states TO service_role, postgres;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_notification_user_states TO authenticated;

-- 7. Enable RLS on both tables
ALTER TABLE public.seo_manager_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_notification_user_states ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies on public.seo_manager_notifications
DROP POLICY IF EXISTS "seo_notifications_select_accessible" ON public.seo_manager_notifications;
CREATE POLICY "seo_notifications_select_accessible" ON public.seo_manager_notifications
  FOR SELECT TO authenticated
  USING (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "seo_notifications_update_accessible" ON public.seo_manager_notifications;
CREATE POLICY "seo_notifications_update_accessible" ON public.seo_manager_notifications
  FOR UPDATE TO authenticated
  USING (auth_private.has_client_access(client_id));

-- 9. RLS Policies on public.seo_notification_user_states
DROP POLICY IF EXISTS "user_notif_states_select" ON public.seo_notification_user_states;
CREATE POLICY "user_notif_states_select" ON public.seo_notification_user_states
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "user_notif_states_insert" ON public.seo_notification_user_states;
CREATE POLICY "user_notif_states_insert" ON public.seo_notification_user_states
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "user_notif_states_update" ON public.seo_notification_user_states;
CREATE POLICY "user_notif_states_update" ON public.seo_notification_user_states
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) AND auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "user_notif_states_delete" ON public.seo_notification_user_states;
CREATE POLICY "user_notif_states_delete" ON public.seo_notification_user_states
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) AND auth_private.has_client_access(client_id));
