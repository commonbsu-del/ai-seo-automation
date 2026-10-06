-- Migration: Backend Phase 4 - Frontend Data Layer RLS and Grants
-- Description: Enables authenticated SELECT on client-scoped tables protected by auth_private.has_client_access(client_id).

DO $$
DECLARE
  tbl text;
  tables text[] := ARRAY[
    'keywords',
    'keyword_metrics',
    'rankings',
    'products',
    'collections',
    'pages',
    'seo_competitors',
    'seo_competitor_urls',
    'seo_competitor_keywords',
    'seo_findings',
    'seo_keyword_opportunities',
    'seo_tasks',
    'seo_task_history',
    'seo_approvals',
    'seo_approval_history',
    'seo_reports',
    'sync_runs',
    'page_analytics',
    'gsc_monthly_comparisons'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    -- 1. Ensure table has RLS enabled
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);

    -- 2. Grant SELECT to authenticated and service_role
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated, service_role;', tbl);

    -- 3. Drop existing select policy if exists to make it idempotent
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_select_accessible', tbl);

    -- 4. Create client-scoped SELECT policy
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (auth_private.has_client_access(client_id));',
      tbl || '_select_accessible',
      tbl
    );
  END LOOP;
END $$;
