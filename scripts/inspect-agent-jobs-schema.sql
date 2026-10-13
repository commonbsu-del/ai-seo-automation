-- 1. Inspect columns and data types of agent_jobs
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'agent_jobs'
ORDER BY ordinal_position;

-- 2. Inspect constraints
SELECT conname, contype, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'public.agent_jobs'::regclass;

-- 3. Inspect indexes
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public' AND tablename = 'agent_jobs';

-- 4. Inspect RLS status and policies
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'agent_jobs';

SELECT polname, polcmd, polpermissive, polroles::regrole[], pg_get_expr(polqual, polrelid) as qual, pg_get_expr(polwithcheck, polrelid) as with_check
FROM pg_policy
WHERE polrelid = 'public.agent_jobs'::regclass;

-- 5. Inspect permissions / grants on agent_jobs
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'agent_jobs';

-- 6. Sample rows in agent_jobs
SELECT * FROM public.agent_jobs LIMIT 5;
