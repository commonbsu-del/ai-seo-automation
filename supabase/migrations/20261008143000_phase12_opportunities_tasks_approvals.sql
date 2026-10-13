-- Migration: Phase 12 — Opportunities, Tasks, Approvals RLS & Storage Model
-- Description: Creates authoritative public.seo_opportunities table with RLS and deduplication.
--              Adds authenticated UPDATE and INSERT policies for public.seo_approvals,
--              public.seo_approval_history, and public.seo_task_history.
--              Maintains strict client isolation via auth_private.has_client_access(client_id).

-- 1. Create public.seo_opportunities table if not exists
CREATE TABLE IF NOT EXISTS public.seo_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  opportunity_type text NOT NULL DEFAULT 'on_page',
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  impact text DEFAULT 'medium',
  confidence numeric CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  source_agent text,
  keyword text,
  url text,
  product_id uuid,
  competitor_id uuid,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'accepted', 'dismissed', 'converted_to_task')),
  fingerprint text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_seo_opportunities_client_fingerprint UNIQUE (client_id, fingerprint)
);

-- Indexes for performance and client filtering
CREATE INDEX IF NOT EXISTS idx_seo_opportunities_client ON public.seo_opportunities(client_id);
CREATE INDEX IF NOT EXISTS idx_seo_opportunities_client_status ON public.seo_opportunities(client_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_seo_opportunities_client_priority ON public.seo_opportunities(client_id, priority);
CREATE INDEX IF NOT EXISTS idx_seo_opportunities_source ON public.seo_opportunities(client_id, source_agent);

-- 2. Enable RLS and grant permissions on seo_opportunities
ALTER TABLE public.seo_opportunities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_opportunities TO authenticated, service_role;

DROP POLICY IF EXISTS "seo_opportunities_select_accessible" ON public.seo_opportunities;
CREATE POLICY "seo_opportunities_select_accessible" ON public.seo_opportunities
  FOR SELECT TO authenticated
  USING (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "seo_opportunities_insert_accessible" ON public.seo_opportunities;
CREATE POLICY "seo_opportunities_insert_accessible" ON public.seo_opportunities
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "seo_opportunities_update_accessible" ON public.seo_opportunities;
CREATE POLICY "seo_opportunities_update_accessible" ON public.seo_opportunities
  FOR UPDATE TO authenticated
  USING (auth_private.has_client_access(client_id))
  WITH CHECK (auth_private.has_client_access(client_id));

-- 3. Add UPDATE and INSERT policies for public.seo_approvals
GRANT UPDATE, INSERT ON public.seo_approvals TO authenticated;

DROP POLICY IF EXISTS "seo_approvals_update_accessible" ON public.seo_approvals;
CREATE POLICY "seo_approvals_update_accessible" ON public.seo_approvals
  FOR UPDATE TO authenticated
  USING (auth_private.has_client_access(client_id))
  WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "seo_approvals_insert_accessible" ON public.seo_approvals;
CREATE POLICY "seo_approvals_insert_accessible" ON public.seo_approvals
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.has_client_access(client_id));

-- 4. Add INSERT policy for public.seo_approval_history
GRANT INSERT ON public.seo_approval_history TO authenticated;

DROP POLICY IF EXISTS "seo_approval_history_insert_accessible" ON public.seo_approval_history;
CREATE POLICY "seo_approval_history_insert_accessible" ON public.seo_approval_history
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.has_client_access(client_id));

-- 5. Add INSERT policy for public.seo_task_history
GRANT INSERT ON public.seo_task_history TO authenticated;

DROP POLICY IF EXISTS "seo_task_history_insert_accessible" ON public.seo_task_history;
CREATE POLICY "seo_task_history_insert_accessible" ON public.seo_task_history
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.has_client_access(client_id));

-- 6. Populate initial SEO-10 records from seo_keyword_opportunities into seo_opportunities if empty
INSERT INTO public.seo_opportunities (
  client_id,
  title,
  description,
  opportunity_type,
  priority,
  impact,
  confidence,
  source_agent,
  keyword,
  url,
  evidence,
  status,
  fingerprint,
  created_at,
  updated_at
)
SELECT 
  ko.client_id,
  COALESCE('Optimize page for "' || ko.seed_keyword || '" (' || ko.opportunity_type || ')', 'Keyword Opportunity'),
  COALESCE(
    (SELECT string_agg(elem::text, '; ') FROM jsonb_array_elements_text(ko.priority_reasons) elem),
    'Keyword cluster opportunity identified by SEO-10'
  ),
  ko.opportunity_type,
  CASE 
    WHEN lower(ko.priority) = 'critical' THEN 'critical'
    WHEN lower(ko.priority) = 'high' THEN 'high'
    WHEN lower(ko.priority) = 'low' THEN 'low'
    ELSE 'medium'
  END,
  'high',
  0.85,
  'SEO-10',
  ko.seed_keyword,
  COALESCE(ko.ranking_url, (ko.catalog_match->>'url')),
  jsonb_build_object(
    'seed_keyword', ko.seed_keyword,
    'search_volume', ko.search_volume,
    'current_position', ko.current_position,
    'gsc_impressions', ko.gsc_impressions,
    'gsc_clicks', ko.gsc_clicks,
    'priority_factors', ko.priority_factors,
    'priority_reasons', ko.priority_reasons,
    'catalog_match', ko.catalog_match,
    'ranking_urls', ko.ranking_urls
  ),
  'new',
  'seo10_' || ko.id::text,
  ko.created_at,
  ko.updated_at
FROM public.seo_keyword_opportunities ko
ON CONFLICT (client_id, fingerprint) DO NOTHING;
