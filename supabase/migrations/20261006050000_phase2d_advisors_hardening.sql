-- Phase 2d: Security and Performance Advisors Hardening

-- 1. Security Advisor: Enable RLS on public.products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 2. Security Advisor: Fix function search_path mutability
ALTER FUNCTION public.trigger_set_timestamp() SET search_path = public;
ALTER FUNCTION public.trigger_set_timestamp_seo_competitor_keywords() SET search_path = public;
ALTER FUNCTION public.trigger_set_timestamp_seo_competitors() SET search_path = public;
ALTER FUNCTION public.trigger_set_timestamp_seo_serp_results() SET search_path = public;
ALTER FUNCTION public.update_competitors_updated_at() SET search_path = public;

-- 3. Security Advisor: Revoke public execution of is_platform_admin() from anon and PUBLIC
REVOKE ALL ON FUNCTION public.is_platform_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_platform_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_platform_admin() TO authenticated;

-- 4. Performance Advisor: Drop duplicate index on client_members
DROP INDEX IF EXISTS public.idx_cm_user_id;

-- 5. Performance Advisor: Wrap auth.jwt() with (select auth.jwt()) to enable InitPlan optimization
ALTER POLICY "Service role has full access to keyword metrics"
  ON public.seo_keyword_metrics
  USING (((select auth.jwt()) ->> 'role') = 'service_role');

ALTER POLICY "Service role has full access to SERP results"
  ON public.seo_serp_results
  USING (((select auth.jwt()) ->> 'role') = 'service_role');

ALTER POLICY "Service role has full access to competitor keywords"
  ON public.seo_competitor_keywords
  USING (((select auth.jwt()) ->> 'role') = 'service_role');

ALTER POLICY "Service role has full access to competitors"
  ON public.seo_competitors
  USING (((select auth.jwt()) ->> 'role') = 'service_role');

ALTER POLICY "Service role has full access to rank snapshots"
  ON public.seo_rankings
  USING (((select auth.jwt()) ->> 'role') = 'service_role')
  WITH CHECK (((select auth.jwt()) ->> 'role') = 'service_role');

ALTER POLICY "Service role has full access to keyword opportunities"
  ON public.seo_keyword_opportunities
  USING (((select auth.jwt()) ->> 'role') = 'service_role')
  WITH CHECK (((select auth.jwt()) ->> 'role') = 'service_role');

