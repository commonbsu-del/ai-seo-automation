-- Read-only. Run in Supabase SQL Editor after applying migrations.
SELECT
  n.nspname                                   AS schema,
  p.proname                                   AS function,
  pg_get_function_identity_arguments(p.oid)   AS args,
  p.proconfig                                 AS config,      -- expect {search_path=""}
  has_function_privilege('anon',          p.oid, 'EXECUTE') AS anon_exec,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_exec,
  p.proacl                                    AS acl
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE p.prosecdef
  AND n.nspname NOT IN ('pg_catalog','information_schema','auth','storage','realtime','extensions','graphql','graphql_public','vault','pgsodium','supabase_functions','net','cron')
ORDER BY 1, 2;
