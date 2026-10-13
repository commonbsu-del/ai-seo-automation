SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'agent_runs';

SELECT polname, polcmd, polroles::regrole[], pg_get_expr(polqual, polrelid) as qual
FROM pg_policy
WHERE polrelid = 'public.agent_runs'::regclass;
