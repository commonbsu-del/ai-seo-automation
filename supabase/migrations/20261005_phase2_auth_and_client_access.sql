-- Migration: Backend Phase 2 - Supabase Authentication & Client Access
-- Description: Creates profiles, clients, user_client_access, client_invitations, private security functions, RLS policies, and triggers.

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PRIVATE SCHEMA FOR PRIVILEGED RLS EVALUATION
CREATE SCHEMA IF NOT EXISTS auth_private;
REVOKE ALL ON SCHEMA auth_private FROM PUBLIC;
GRANT USAGE ON SCHEMA auth_private TO authenticated, service_role;

-- 3. TABLES

-- Table: public.profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Table: public.clients
CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  domain text,
  website_url text,
  industry text,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Setup Required', 'Paused', 'Inactive', 'Archived')),
  country text DEFAULT 'India',
  timezone text DEFAULT 'Asia/Kolkata',
  primary_market text DEFAULT 'India',
  primary_location text,
  language text DEFAULT 'English',
  business_type text DEFAULT 'Ecommerce',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Table: public.user_client_access (Core Multi-Tenant Membership)
CREATE TABLE IF NOT EXISTS public.user_client_access (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  PRIMARY KEY (user_id, client_id)
);

-- Table: public.client_invitations
CREATE TABLE IF NOT EXISTS public.client_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user', 'viewer')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked', 'expired')),
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  accepted_at timestamptz,
  CONSTRAINT unique_pending_invitation UNIQUE (client_id, email, status)
);

-- 4. INDEXES
CREATE INDEX IF NOT EXISTS idx_uca_user_id ON public.user_client_access(user_id);
CREATE INDEX IF NOT EXISTS idx_uca_client_id ON public.user_client_access(client_id);
CREATE INDEX IF NOT EXISTS idx_clients_slug ON public.clients(slug);
CREATE INDEX IF NOT EXISTS idx_invitations_client_id ON public.client_invitations(client_id);
CREATE INDEX IF NOT EXISTS idx_invitations_email ON public.client_invitations(lower(trim(email)));

-- 5. SECURE HELPER FUNCTIONS IN auth_private SCHEMA
-- Breaks RLS recursion by querying user_client_access with SECURITY DEFINER and search_path = ''

CREATE OR REPLACE FUNCTION auth_private.has_client_access(target_client_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_client_access uca
    WHERE uca.user_id = (SELECT auth.uid())
      AND uca.client_id = target_client_id
  );
$$;

CREATE OR REPLACE FUNCTION auth_private.can_manage_client_users(target_client_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_client_access uca
    WHERE uca.user_id = (SELECT auth.uid())
      AND uca.client_id = target_client_id
      AND uca.role IN ('agency_admin', 'agency_manager', 'client_admin')
  );
$$;

CREATE OR REPLACE FUNCTION auth_private.get_user_client_role(target_client_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT uca.role
  FROM public.user_client_access uca
  WHERE uca.user_id = (SELECT auth.uid())
    AND uca.client_id = target_client_id
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION auth_private.has_client_access(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION auth_private.has_client_access(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION auth_private.can_manage_client_users(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION auth_private.can_manage_client_users(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION auth_private.get_user_client_role(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION auth_private.get_user_client_role(uuid) TO authenticated, service_role;

-- 6. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_client_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_invitations ENABLE ROW LEVEL SECURITY;

-- 7. RLS POLICIES

-- Profiles policies
DROP POLICY IF EXISTS "profiles_select_own_or_colleague" ON public.profiles;
CREATE POLICY "profiles_select_own_or_colleague" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.user_client_access uca
      WHERE uca.user_id = public.profiles.id
        AND auth_private.has_client_access(uca.client_id)
    )
  );

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- Clients policies
DROP POLICY IF EXISTS "clients_select_accessible" ON public.clients;
CREATE POLICY "clients_select_accessible" ON public.clients
  FOR SELECT
  TO authenticated
  USING (auth_private.has_client_access(id));

DROP POLICY IF EXISTS "clients_update_admin" ON public.clients;
CREATE POLICY "clients_update_admin" ON public.clients
  FOR UPDATE
  TO authenticated
  USING (auth_private.can_manage_client_users(id))
  WITH CHECK (auth_private.can_manage_client_users(id));

-- user_client_access policies
DROP POLICY IF EXISTS "uca_select_membership" ON public.user_client_access;
CREATE POLICY "uca_select_membership" ON public.user_client_access
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR auth_private.has_client_access(client_id)
  );

DROP POLICY IF EXISTS "uca_manage_members" ON public.user_client_access;
CREATE POLICY "uca_manage_members" ON public.user_client_access
  FOR ALL
  TO authenticated
  USING (auth_private.can_manage_client_users(client_id))
  WITH CHECK (auth_private.can_manage_client_users(client_id));

-- client_invitations policies
DROP POLICY IF EXISTS "invitations_manage_admin" ON public.client_invitations;
CREATE POLICY "invitations_manage_admin" ON public.client_invitations
  FOR ALL
  TO authenticated
  USING (auth_private.can_manage_client_users(client_id))
  WITH CHECK (auth_private.can_manage_client_users(client_id));

-- 8. MINIMUM DATABASE GRANTS
REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE ALL ON TABLE public.clients FROM anon;
REVOKE ALL ON TABLE public.user_client_access FROM anon;
REVOKE ALL ON TABLE public.client_invitations FROM anon;

GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT ON TABLE public.clients TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_client_access TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.client_invitations TO authenticated;

-- Service role has full access
GRANT ALL ON TABLE public.profiles TO service_role;
GRANT ALL ON TABLE public.clients TO service_role;
GRANT ALL ON TABLE public.user_client_access TO service_role;
GRANT ALL ON TABLE public.client_invitations TO service_role;

-- 9. TRIGGERS

-- Auto-create profile on auth.users insert/update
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

  -- Auto-claim pending invitations for this email
  PERFORM public.claim_pending_invitations_for_user(new.id, lower(trim(new.email)));

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, raw_user_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper function to claim invitations
CREATE OR REPLACE FUNCTION public.claim_pending_invitations_for_user(target_user_id uuid, target_email text)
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
    WHERE lower(trim(email)) = target_email
      AND status = 'pending'
      AND (expires_at IS NULL OR expires_at > now())
  LOOP
    INSERT INTO public.user_client_access (user_id, client_id, role, created_by)
    VALUES (target_user_id, v_invitation.client_id, v_invitation.role, v_invitation.invited_by)
    ON CONFLICT (user_id, client_id) DO UPDATE
    SET role = EXCLUDED.role;

    UPDATE public.client_invitations
    SET status = 'accepted', accepted_at = now()
    WHERE id = v_invitation.id;
  END LOOP;
END;
$$;

-- 10. SEED INITIAL WORKSPACES
INSERT INTO public.clients (id, name, slug, domain, website_url, industry, status, country, timezone, primary_market, primary_location, language, business_type)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Wexley', 'wexley', 'wexley.in', 'https://wexley.in', 'Furniture', 'Active', 'India', 'Asia/Kolkata', 'India', 'Bangalore', 'English', 'Ecommerce'),
  ('a0000000-0000-0000-0000-000000000002', 'Ravencraft', 'ravencraft', 'ravencraft.example', 'https://ravencraft.example', 'Furniture', 'Active', 'India', 'Asia/Kolkata', 'India', 'Mumbai', 'English', 'Ecommerce')
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  domain = EXCLUDED.domain,
  website_url = EXCLUDED.website_url,
  industry = EXCLUDED.industry,
  status = EXCLUDED.status;
