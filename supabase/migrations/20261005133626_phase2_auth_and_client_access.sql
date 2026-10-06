-- Migration: Backend Phase 2 - Reconciled Supabase Authentication & Client Access
-- Description: Evolved client_members table, added client_invitations, auth_private schema, RLS policies, and handle_new_user trigger.

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PRIVATE SCHEMA FOR PRIVILEGED RLS EVALUATION
CREATE SCHEMA IF NOT EXISTS auth_private;
REVOKE ALL ON SCHEMA auth_private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA auth_private TO authenticated, service_role;

-- 3. EVOLVE client_members TABLE (Permanent Membership Source of Truth)
ALTER TABLE public.client_members ADD COLUMN IF NOT EXISTS role text;
ALTER TABLE public.client_members ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Migration Guard: Abort if unsupported roles exist in profiles or client_members
DO $$
DECLARE
  v_invalid_profile_roles text[];
  v_invalid_member_roles text[];
BEGIN
  -- Check profiles.role
  SELECT array_agg(DISTINCT role) INTO v_invalid_profile_roles
  FROM public.profiles
  WHERE role NOT IN ('admin', 'viewer', 'agency_admin', 'agency_manager', 'client_admin', 'client_user');

  IF v_invalid_profile_roles IS NOT NULL AND array_length(v_invalid_profile_roles, 1) > 0 THEN
    RAISE EXCEPTION 'MIGRATION ABORTED: Unsupported role values found in public.profiles.role: %', array_to_string(v_invalid_profile_roles, ', ');
  END IF;

  -- Check client_members.role_override
  SELECT array_agg(DISTINCT role_override) INTO v_invalid_member_roles
  FROM public.client_members
  WHERE role_override IS NOT NULL
    AND role_override NOT IN ('admin', 'viewer', 'agency_admin', 'agency_manager', 'client_admin', 'client_user');

  IF v_invalid_member_roles IS NOT NULL AND array_length(v_invalid_member_roles, 1) > 0 THEN
    RAISE EXCEPTION 'MIGRATION ABORTED: Unsupported role_override values found in public.client_members.role_override: %', array_to_string(v_invalid_member_roles, ', ');
  END IF;
END $$;

-- Safe Role Backfill Logic: Map existing live roles
UPDATE public.client_members cm
SET role = COALESCE(
  CASE
    WHEN cm.role_override = 'admin' THEN 'agency_admin'
    WHEN cm.role_override = 'viewer' THEN 'viewer'
    WHEN cm.role_override IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user') THEN cm.role_override
    ELSE NULL
  END,
  CASE
    WHEN p.role = 'admin' THEN 'agency_admin'
    WHEN p.role = 'viewer' THEN 'viewer'
    ELSE NULL
  END
)
FROM public.profiles p
WHERE cm.user_id = p.id AND (cm.role IS NULL);

-- Default remaining null roles to 'viewer'
UPDATE public.client_members
SET role = 'viewer'
WHERE role IS NULL;

-- Enforce NOT NULL and Allowed Roles Constraint
ALTER TABLE public.client_members ALTER COLUMN role SET DEFAULT 'viewer';
ALTER TABLE public.client_members ALTER COLUMN role SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'check_client_members_role'
  ) THEN
    ALTER TABLE public.client_members
    ADD CONSTRAINT check_client_members_role
    CHECK (role IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user', 'viewer'));
  END IF;
END $$;

-- 4. TABLE: public.client_invitations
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

-- 5. INDEXES
CREATE INDEX IF NOT EXISTS idx_cm_user_id ON public.client_members(user_id);
CREATE INDEX IF NOT EXISTS idx_cm_client_id ON public.client_members(client_id);
CREATE INDEX IF NOT EXISTS idx_clients_slug ON public.clients(slug);
CREATE INDEX IF NOT EXISTS idx_invitations_client_id ON public.client_invitations(client_id);
CREATE INDEX IF NOT EXISTS idx_invitations_email ON public.client_invitations(lower(trim(email)));

-- 6. SECURE HELPER FUNCTIONS IN auth_private SCHEMA
CREATE OR REPLACE FUNCTION auth_private.has_client_access(target_client_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.client_members cm
    WHERE cm.user_id = (SELECT auth.uid())
      AND cm.client_id = target_client_id
      AND cm.active = true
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
    FROM public.client_members cm
    WHERE cm.user_id = (SELECT auth.uid())
      AND cm.client_id = target_client_id
      AND cm.active = true
      AND cm.role IN ('agency_admin', 'agency_manager', 'client_admin')
  );
$$;

CREATE OR REPLACE FUNCTION auth_private.get_user_client_role(target_client_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT cm.role
  FROM public.client_members cm
  WHERE cm.user_id = (SELECT auth.uid())
    AND cm.client_id = target_client_id
    AND cm.active = true
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION auth_private.has_client_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION auth_private.has_client_access(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION auth_private.can_manage_client_users(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION auth_private.can_manage_client_users(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION auth_private.get_user_client_role(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION auth_private.get_user_client_role(uuid) TO authenticated, service_role;

-- Reconcile existing public.has_client_access function to delegate safely
CREATE OR REPLACE FUNCTION public.has_client_access(target_client_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT auth_private.has_client_access(target_client_id);
$$;

REVOKE ALL ON FUNCTION public.has_client_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_client_access(uuid) TO authenticated, service_role;

-- 7. ROW LEVEL SECURITY POLICIES

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_invitations ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "profiles_select_own_or_colleague" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "profiles_select_own_or_colleague" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.client_members cm
      WHERE cm.user_id = public.profiles.id
        AND auth_private.has_client_access(cm.client_id)
    )
  );

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Clients Policies
DROP POLICY IF EXISTS "clients_select_accessible" ON public.clients;
DROP POLICY IF EXISTS "Users can view assigned clients" ON public.clients;
CREATE POLICY "clients_select_accessible" ON public.clients
  FOR SELECT
  TO authenticated
  USING (auth_private.has_client_access(id));

-- client_members Policies (READ ONLY FOR BROWSER USERS)
DROP POLICY IF EXISTS "cm_select_membership" ON public.client_members;
DROP POLICY IF EXISTS "Users can view own client memberships" ON public.client_members;
CREATE POLICY "cm_select_membership" ON public.client_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR auth_private.can_manage_client_users(client_id)
  );

-- client_invitations Policies (SELECT ONLY FOR SCOPED MANAGERS)
DROP POLICY IF EXISTS "invitations_select_admin" ON public.client_invitations;
DROP POLICY IF EXISTS "invitations_manage_admin" ON public.client_invitations;
CREATE POLICY "invitations_select_admin" ON public.client_invitations
  FOR SELECT
  TO authenticated
  USING (auth_private.can_manage_client_users(client_id));
