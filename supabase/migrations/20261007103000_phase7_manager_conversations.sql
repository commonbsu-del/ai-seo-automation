-- Migration: Phase 7 — SEO Manager Conversations, Messages & Task Creation Support
-- Description: Creates client-scoped tables for conversation persistence, message history,
--              structured manager response persistence, and RLS policies enforcing tenant isolation.

-- 1. Support task creation from SEO Manager
ALTER TABLE public.seo_tasks ALTER COLUMN finding_id DROP NOT NULL;

GRANT INSERT, UPDATE, DELETE ON public.seo_tasks TO authenticated, service_role;

DROP POLICY IF EXISTS "seo_tasks_insert_accessible" ON public.seo_tasks;
CREATE POLICY "seo_tasks_insert_accessible" ON public.seo_tasks
  FOR INSERT TO authenticated
  WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "seo_tasks_update_accessible" ON public.seo_tasks;
CREATE POLICY "seo_tasks_update_accessible" ON public.seo_tasks
  FOR UPDATE TO authenticated
  USING (auth_private.has_client_access(client_id))
  WITH CHECK (auth_private.has_client_access(client_id));

-- 2. Create seo_manager_conversations
CREATE TABLE IF NOT EXISTS public.seo_manager_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Create seo_manager_messages
CREATE TABLE IF NOT EXISTS public.seo_manager_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.seo_manager_conversations(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'manager', 'system')),
  content text NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'analyzing', 'partial', 'failed', 'no-data')),
  structured_response jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Indexes
CREATE INDEX IF NOT EXISTS idx_smc_client_id ON public.seo_manager_conversations(client_id);
CREATE INDEX IF NOT EXISTS idx_smc_updated_at ON public.seo_manager_conversations(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_smm_conversation_id ON public.seo_manager_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_smm_client_id ON public.seo_manager_messages(client_id);
CREATE INDEX IF NOT EXISTS idx_smm_created_at ON public.seo_manager_messages(created_at ASC);

-- 5. RLS & Grants
ALTER TABLE public.seo_manager_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_manager_messages ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.seo_manager_conversations TO authenticated, service_role;
GRANT ALL ON public.seo_manager_messages TO authenticated, service_role;

DROP POLICY IF EXISTS "smc_select_accessible" ON public.seo_manager_conversations;
CREATE POLICY "smc_select_accessible" ON public.seo_manager_conversations
  FOR SELECT TO authenticated USING (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smc_insert_accessible" ON public.seo_manager_conversations;
CREATE POLICY "smc_insert_accessible" ON public.seo_manager_conversations
  FOR INSERT TO authenticated WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smc_update_accessible" ON public.seo_manager_conversations;
CREATE POLICY "smc_update_accessible" ON public.seo_manager_conversations
  FOR UPDATE TO authenticated
  USING (auth_private.has_client_access(client_id))
  WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smc_delete_accessible" ON public.seo_manager_conversations;
CREATE POLICY "smc_delete_accessible" ON public.seo_manager_conversations
  FOR DELETE TO authenticated USING (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smm_select_accessible" ON public.seo_manager_messages;
CREATE POLICY "smm_select_accessible" ON public.seo_manager_messages
  FOR SELECT TO authenticated USING (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smm_insert_accessible" ON public.seo_manager_messages;
CREATE POLICY "smm_insert_accessible" ON public.seo_manager_messages
  FOR INSERT TO authenticated WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smm_update_accessible" ON public.seo_manager_messages;
CREATE POLICY "smm_update_accessible" ON public.seo_manager_messages
  FOR UPDATE TO authenticated
  USING (auth_private.has_client_access(client_id))
  WITH CHECK (auth_private.has_client_access(client_id));

DROP POLICY IF EXISTS "smm_delete_accessible" ON public.seo_manager_messages;
CREATE POLICY "smm_delete_accessible" ON public.seo_manager_messages
  FOR DELETE TO authenticated USING (auth_private.has_client_access(client_id));
