-- Migration: Phase 15 Extension - Shopify Concurrency Lock & Schema Hardening
-- Adds distributed refresh lease lock and version tracking to client_integration_credentials.
-- Allows encrypted_access_token to be nullable during initial Mode A client credential setup.

ALTER TABLE public.client_integration_credentials
ADD COLUMN IF NOT EXISTS refresh_locked_until TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1;

ALTER TABLE public.client_integration_credentials
ALTER COLUMN encrypted_access_token DROP NOT NULL;
