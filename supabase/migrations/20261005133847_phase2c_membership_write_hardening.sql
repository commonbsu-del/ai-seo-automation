-- Migration: Phase 2c - Membership & Invitation Write Hardening and Least Privilege Grants
-- Ensures membership & invitation mutations are SERVER-ONLY and revokes dangerous table grants.

-- 1. REVOKE DANGEROUS TABLE GRANTS (TRUNCATE, TRIGGER, REFERENCES) FROM anon & authenticated
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.clients FROM anon, authenticated;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.profiles FROM anon, authenticated;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.client_members FROM anon, authenticated;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.client_invitations FROM anon, authenticated;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.client_context FROM anon, authenticated;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.client_settings FROM anon, authenticated;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE public.client_integrations FROM anon, authenticated;

-- 2. ENFORCE SERVER-ONLY MUTATIONS FOR client_members & client_invitations
-- Authenticated browser users are granted SELECT ONLY.
-- INSERT, UPDATE, DELETE on client_members and client_invitations are REVOKED from authenticated & anon.

REVOKE INSERT, UPDATE, DELETE ON TABLE public.client_members FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.client_invitations FROM anon, authenticated;

GRANT SELECT ON TABLE public.client_members TO authenticated;
GRANT SELECT ON TABLE public.client_invitations TO authenticated;

-- Service role retains full administrative privileges for server-side route handlers
GRANT ALL ON TABLE public.client_members TO service_role;
GRANT ALL ON TABLE public.client_invitations TO service_role;
