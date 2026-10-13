-- Migration: Phase 15 - Wexley GSC Property Correction
-- Description: Corrects Wexley Google Search Console integration property from domain (sc-domain:wexley.in) to verified URL-prefix (https://wexley.in/).

UPDATE public.client_integrations
SET
  external_account_id = 'https://wexley.in/',
  config_json = jsonb_set(
    jsonb_set(
      config_json,
      '{property}',
      '"https://wexley.in/"'
    ),
    '{property_type}',
    '"url_prefix"'
  ),
  updated_at = NOW()
WHERE client_id = '9ec63a40-2e55-4a09-b85a-fef2cd94faee'
  AND provider = 'gsc';
