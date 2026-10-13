-- Constraints
SELECT conname, contype, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'public.agent_jobs'::regclass;

-- Policies
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'agent_jobs';

SELECT polname, polcmd, polpermissive, polroles::regrole[], pg_get_expr(polqual, polrelid) as qual, pg_get_expr(polwithcheck, polrelid) as with_check
FROM pg_policy
WHERE polrelid = 'public.agent_jobs'::regclass;
