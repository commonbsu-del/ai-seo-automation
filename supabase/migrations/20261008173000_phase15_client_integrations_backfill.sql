-- Migration: Phase 15 - Client Integrations Backfill & Hardening
-- Description: Cleans legacy platform services from client_integrations, backfills verified Wexley metadata from sync_runs, and hardens RLS.

-- 1. Remove legacy platform service rows from client_integrations (DataForSEO is platform-level, not client-scoped)
DELETE FROM public.client_integrations WHERE provider = 'dataforseo';

-- 2. Backfill verified Wexley integration connection metadata
-- Wexley client ID: 9ec63a40-2e55-4a09-b85a-fef2cd94faee
UPDATE public.client_integrations
SET
  status = 'connected',
  external_account_id = 'sc-domain:wexley.in',
  config_json = jsonb_build_object(
    'property', 'sc-domain:wexley.in',
    'property_type', 'domain',
    'account_email', 'marketing@wexley.in'
  ),
  last_sync_at = '2026-10-07 12:36:52.799+00',
  last_sync_status = 'completed',
  updated_at = NOW()
WHERE client_id = '9ec63a40-2e55-4a09-b85a-fef2cd94faee' AND provider = 'gsc';

UPDATE public.client_integrations
SET
  status = 'connected',
  external_account_id = 'wexley.myshopify.com',
  config_json = jsonb_build_object(
    'store_domain', 'wexley.myshopify.com',
    'products_count', 220
  ),
  last_sync_at = '2026-10-07 12:36:46.338+00',
  last_sync_status = 'completed',
  updated_at = NOW()
WHERE client_id = '9ec63a40-2e55-4a09-b85a-fef2cd94faee' AND provider = 'shopify';

UPDATE public.client_integrations
SET
  config_json = jsonb_build_object(
    'property_id', '541008911',
    'property_name', 'Wexley GA4',
    'account_email', 'marketing@wexley.in'
  ),
  updated_at = NOW()
WHERE client_id = '9ec63a40-2e55-4a09-b85a-fef2cd94faee' AND provider = 'ga4';

-- 3. Ensure client-scoped RLS is standardized with auth_private.has_client_access
ALTER TABLE public.client_integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view assigned client integrations" ON public.client_integrations;
DROP POLICY IF EXISTS "client_integrations_select_accessible" ON public.client_integrations;

CREATE POLICY "client_integrations_select_accessible"
ON public.client_integrations
FOR SELECT
TO authenticated
USING (auth_private.has_client_access(client_id));

-- Grant SELECT only to authenticated, service_role retains full access
REVOKE ALL ON public.client_integrations FROM authenticated;
GRANT SELECT ON public.client_integrations TO authenticated;
GRANT ALL ON public.client_integrations TO service_role;
