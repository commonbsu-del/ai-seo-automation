-- Migration: Phase 9 — Connect Rankings → SEO-11: RLS and Grants for public.seo_rankings
-- Description: Enables client-scoped SELECT on public.seo_rankings protected by auth_private.has_client_access(client_id).
--              Grants SELECT to authenticated and service_role, preserving strict tenant isolation.

-- 1. Ensure table has RLS enabled
ALTER TABLE public.seo_rankings ENABLE ROW LEVEL SECURITY;

-- 2. Grant SELECT to authenticated and service_role
GRANT SELECT ON public.seo_rankings TO authenticated, service_role;

-- 3. Create client-scoped SELECT policy using established auth_private.has_client_access(client_id) pattern
DROP POLICY IF EXISTS "seo_rankings_select_accessible" ON public.seo_rankings;
CREATE POLICY "seo_rankings_select_accessible" ON public.seo_rankings
  FOR SELECT TO authenticated
  USING (auth_private.has_client_access(client_id));
