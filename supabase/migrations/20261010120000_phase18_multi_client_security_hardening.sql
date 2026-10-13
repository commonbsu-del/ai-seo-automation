-- Migration: Phase 18 — Multi-Client Security & Authorization Hardening
-- Description:
-- 1. Introduces auth_private.can_write_client_data(client_id) to strictly enforce read-only (viewer) isolation.
-- 2. Hardens public.seo_manager_notifications by revoking UPDATE from authenticated users.
-- 3. Hardens RLS policies on agent_jobs, seo_tasks, seo_approvals, seo_opportunities to require write permission.
-- 4. Corrects table grants on public.profiles to ensure service_role administrative queries succeed.
-- 5. Revokes dangerous table privileges (TRUNCATE, TRIGGER, REFERENCES) from anon and authenticated across public schema.

-- 1. Helper function: auth_private.can_write_client_data
CREATE OR REPLACE FUNCTION auth_private.can_write_client_data(target_client_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.client_members cm
    WHERE cm.user_id = (SELECT auth.uid())
      AND cm.client_id = target_client_id
      AND cm.active = true
      AND cm.role IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user')
  );
$$;

REVOKE ALL ON FUNCTION auth_private.can_write_client_data(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION auth_private.can_write_client_data(uuid) TO authenticated, service_role;

-- 2. Hardened RLS & Grants for public.seo_manager_notifications
-- Browser users must NOT update the operational notification event table.
-- Per-user read & dismissed states are recorded in public.seo_notification_user_states.
REVOKE UPDATE, INSERT, DELETE ON public.seo_manager_notifications FROM authenticated, anon;
DROP POLICY IF EXISTS "seo_notifications_update_accessible" ON public.seo_manager_notifications;

-- 3. Hardened RLS on public.agent_jobs
DROP POLICY IF EXISTS "agent_jobs_insert_accessible" ON public.agent_jobs;
CREATE POLICY "agent_jobs_insert_accessible" ON public.agent_jobs
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.can_write_client_data(client_id));

-- 4. Hardened RLS on public.seo_tasks
DROP POLICY IF EXISTS "seo_tasks_insert_accessible" ON public.seo_tasks;
CREATE POLICY "seo_tasks_insert_accessible" ON public.seo_tasks
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.can_write_client_data(client_id));

DROP POLICY IF EXISTS "seo_tasks_update_accessible" ON public.seo_tasks;
CREATE POLICY "seo_tasks_update_accessible" ON public.seo_tasks
  FOR UPDATE TO authenticated
  USING (auth_private.can_write_client_data(client_id))
  WITH CHECK (auth_private.can_write_client_data(client_id));

-- 5. Hardened RLS on public.seo_approvals
DROP POLICY IF EXISTS "seo_approvals_insert_accessible" ON public.seo_approvals;
CREATE POLICY "seo_approvals_insert_accessible" ON public.seo_approvals
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.can_write_client_data(client_id));

DROP POLICY IF EXISTS "seo_approvals_update_accessible" ON public.seo_approvals;
CREATE POLICY "seo_approvals_update_accessible" ON public.seo_approvals
  FOR UPDATE TO authenticated
  USING (auth_private.can_write_client_data(client_id))
  WITH CHECK (auth_private.can_write_client_data(client_id));

-- 6. Hardened RLS on public.seo_opportunities
DROP POLICY IF EXISTS "seo_opportunities_insert_accessible" ON public.seo_opportunities;
CREATE POLICY "seo_opportunities_insert_accessible" ON public.seo_opportunities
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.can_write_client_data(client_id));

DROP POLICY IF EXISTS "seo_opportunities_update_accessible" ON public.seo_opportunities;
CREATE POLICY "seo_opportunities_update_accessible" ON public.seo_opportunities
  FOR UPDATE TO authenticated
  USING (auth_private.can_write_client_data(client_id))
  WITH CHECK (auth_private.can_write_client_data(client_id));

-- 7. Hardened RLS on public.seo_approval_history & public.seo_task_history
DROP POLICY IF EXISTS "seo_approval_history_insert_accessible" ON public.seo_approval_history;
CREATE POLICY "seo_approval_history_insert_accessible" ON public.seo_approval_history
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.can_write_client_data(client_id));

DROP POLICY IF EXISTS "seo_task_history_insert_accessible" ON public.seo_task_history;
CREATE POLICY "seo_task_history_insert_accessible" ON public.seo_task_history
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.can_write_client_data(client_id));

-- 8. Fix table grants on public.profiles
GRANT SELECT, UPDATE ON public.profiles TO authenticated, service_role;

-- 9. Revoke browser writes on public.products (managed strictly via backend sync/Shopify)
REVOKE INSERT, UPDATE, DELETE ON public.products FROM authenticated, anon;

-- 10. Least Privilege: Revoke dangerous DDL grants across schema public
REVOKE TRUNCATE, TRIGGER, REFERENCES ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM authenticated;
