-- Migration: Phase 2b - SECURITY DEFINER hardening
-- Supabase applies ALTER DEFAULT PRIVILEGES in schema public that grant EXECUTE
-- to anon/authenticated/service_role explicitly, so REVOKE ... FROM PUBLIC alone
-- is NOT sufficient. Every function below gets explicit revokes.

-- ------------------------------------------------------------------
-- 1. CRITICAL: public.claim_pending_invitations_for_user(uuid, text)
--    Was SECURITY DEFINER in the exposed `public` schema and accepted an
--    arbitrary user_id + email => any caller could RPC it and grant
--    themselves workspace access. Remove from public; trigger-only now.
-- ------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.claim_pending_invitations_for_user(uuid, text);

CREATE OR REPLACE FUNCTION auth_private.claim_pending_invitations_for_user(target_user_id uuid, target_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_invitation RECORD;
BEGIN
  IF target_user_id IS NULL OR target_email IS NULL THEN
    RETURN;
  END IF;

  FOR v_invitation IN
    SELECT *
    FROM public.client_invitations
    WHERE lower(trim(email)) = lower(trim(target_email))
      AND status = 'pending'
      AND (expires_at IS NULL OR expires_at > now())
  LOOP
    -- Never downgrade/overwrite an existing membership role.
    INSERT INTO public.user_client_access (user_id, client_id, role, created_by)
    VALUES (target_user_id, v_invitation.client_id, v_invitation.role, v_invitation.invited_by)
    ON CONFLICT (user_id, client_id) DO NOTHING;

    UPDATE public.client_invitations
    SET status = 'accepted', accepted_at = now()
    WHERE id = v_invitation.id;
  END LOOP;
END;
$$;

-- Trigger-only: nobody may call it directly.
REVOKE ALL ON FUNCTION auth_private.claim_pending_invitations_for_user(uuid, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------------
-- 2. public.handle_new_user() - trigger-only, SECURITY DEFINER.
--    Claim invitations ONLY for confirmed emails.
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
    updated_at = now();

  IF new.email_confirmed_at IS NOT NULL THEN
    PERFORM auth_private.claim_pending_invitations_for_user(new.id, new.email);
  END IF;

  RETURN new;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, email_confirmed_at, raw_user_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------
-- 3. auth_private RLS helpers - intentionally callable by `authenticated`
--    (RLS policies execute as the invoking role). Each filters on auth.uid().
--    auth_private is NOT in the Data API exposed schemas, so no RPC surface.
-- ------------------------------------------------------------------
REVOKE ALL ON FUNCTION auth_private.has_client_access(uuid)       FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION auth_private.can_manage_client_users(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION auth_private.get_user_client_role(uuid)    FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION auth_private.has_client_access(uuid)       TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth_private.can_manage_client_users(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth_private.get_user_client_role(uuid)    TO authenticated, service_role;

REVOKE ALL ON SCHEMA auth_private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA auth_private TO authenticated, service_role;
