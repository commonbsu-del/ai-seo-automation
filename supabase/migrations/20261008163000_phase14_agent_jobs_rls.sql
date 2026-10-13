-- Migration: Phase 14 — Long-Running Jobs: RLS and Grants for public.agent_jobs and public.agent_runs
-- Description: Enables client-scoped SELECT and INSERT on public.agent_jobs protected by
--              auth_private.has_client_access(client_id).
--              Grants SELECT, INSERT, UPDATE to service_role (for background workers and queue processing).
--              Preserves strict tenant isolation and prevents unauthorized mutations from browser clients.

-- 1. Ensure RLS is enabled on agent_jobs
ALTER TABLE public.agent_jobs ENABLE ROW LEVEL SECURITY;

-- 2. Grant permissions on public.agent_jobs
-- Authenticated users can SELECT and INSERT their own client jobs
GRANT SELECT, INSERT ON public.agent_jobs TO authenticated;
-- Service role has full processing capability
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_jobs TO service_role;

-- 3. Drop existing policies if any to ensure clean idempotent migration
DROP POLICY IF EXISTS "agent_jobs_select_accessible" ON public.agent_jobs;
DROP POLICY IF EXISTS "agent_jobs_insert_accessible" ON public.agent_jobs;

-- 4. Create client-scoped SELECT policy using auth_private.has_client_access(client_id)
CREATE POLICY "agent_jobs_select_accessible" ON public.agent_jobs
  FOR SELECT TO authenticated
  USING (auth_private.has_client_access(client_id));

-- 5. Create client-scoped INSERT policy using auth_private.has_client_access(client_id)
CREATE POLICY "agent_jobs_insert_accessible" ON public.agent_jobs
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.has_client_access(client_id));

-- 6. Ensure agent_runs grants are aligned for service_role and authenticated
GRANT SELECT ON public.agent_runs TO authenticated, service_role;
GRANT INSERT, UPDATE ON public.agent_runs TO service_role;
