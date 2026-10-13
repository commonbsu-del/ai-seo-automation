-- Migration: Phase 11 — Competitor Snapshots RLS and Grants
-- Description: Enables client-scoped SELECT on public.seo_competitor_snapshots and
--              public.seo_competitor_keyword_snapshots protected by auth_private.has_client_access(client_id).
--              Grants SELECT to authenticated and service_role, preserving strict tenant isolation.

-- 1. Ensure RLS is enabled on both tables
ALTER TABLE public.seo_competitor_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_competitor_keyword_snapshots ENABLE ROW LEVEL SECURITY;

-- 2. Grant SELECT to authenticated and service_role
GRANT SELECT ON public.seo_competitor_snapshots TO authenticated, service_role;
GRANT SELECT ON public.seo_competitor_keyword_snapshots TO authenticated, service_role;

-- 3. Create client-scoped SELECT policies using auth_private.has_client_access(client_id)
DROP POLICY IF EXISTS "seo_competitor_snapshots_select_accessible" ON public.seo_competitor_snapshots;
CREATE POLICY "seo_competitor_snapshots_select_accessible" ON public.seo_competitor_snapshots
  FOR SELECT TO authenticated
  USING (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "seo_competitor_keyword_snapshots_select_accessible" ON public.seo_competitor_keyword_snapshots;
CREATE POLICY "seo_competitor_keyword_snapshots_select_accessible" ON public.seo_competitor_keyword_snapshots
  FOR SELECT TO authenticated
  USING (auth_private.has_client_access(client_id));
