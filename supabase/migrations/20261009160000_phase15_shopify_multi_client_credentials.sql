-- Migration: Phase 15 Extension - Multi-Client Shopify OAuth & Automatic Token Management
-- Description: Creates server-only credential vault for multi-client Shopify integrations and OAuth state management with strict RLS.

-- 1. Create client_integration_credentials table
CREATE TABLE IF NOT EXISTS public.client_integration_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'shopify',
  auth_mode TEXT NOT NULL CHECK (auth_mode IN ('client_credentials', 'oauth_offline', 'custom_token')),
  store_domain TEXT NOT NULL,
  encrypted_access_token TEXT NOT NULL,
  encrypted_refresh_token TEXT,
  encrypted_client_secret TEXT,
  client_id_key TEXT,
  token_expires_at TIMESTAMPTZ,
  scopes TEXT[] DEFAULT ARRAY['read_products'],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT client_integration_credentials_client_provider_unique UNIQUE (client_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_client_integration_credentials_lookup
ON public.client_integration_credentials (client_id, provider);

CREATE INDEX IF NOT EXISTS idx_client_integration_credentials_domain
ON public.client_integration_credentials (store_domain);

-- 2. Hardened RLS: STRICTLY service_role only. No access for authenticated or anon.
ALTER TABLE public.client_integration_credentials ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.client_integration_credentials FROM anon;
REVOKE ALL ON public.client_integration_credentials FROM authenticated;
GRANT ALL ON public.client_integration_credentials TO service_role;

-- 3. Create shopify_oauth_states table for CSRF and replay attack protection
CREATE TABLE IF NOT EXISTS public.shopify_oauth_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state TEXT NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  store_domain TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shopify_oauth_states_state
ON public.shopify_oauth_states (state);

ALTER TABLE public.shopify_oauth_states ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.shopify_oauth_states FROM anon;
REVOKE ALL ON public.shopify_oauth_states FROM authenticated;
GRANT ALL ON public.shopify_oauth_states TO service_role;
