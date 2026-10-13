WITH tables_info AS (
  SELECT 
    t.table_schema,
    t.table_name,
    c.relrowsecurity AS rls_enabled,
    c.relforcerowsecurity AS rls_forced
  FROM information_schema.tables t
  JOIN pg_class c ON c.relname = t.table_name
  JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = t.table_schema
  WHERE t.table_schema IN ('public', 'auth_private')
    AND t.table_type = 'BASE TABLE'
),
columns_info AS (
  SELECT 
    table_schema,
    table_name,
    bool_or(column_name = 'client_id') AS has_client_id,
    string_agg(column_name, ', ' ORDER BY ordinal_position) AS all_columns
  FROM information_schema.columns
  WHERE table_schema IN ('public', 'auth_private')
  GROUP BY table_schema, table_name
),
fks AS (
  SELECT
    tc.table_schema,
    tc.table_name,
    json_agg(json_build_object(
      'constraint_name', tc.constraint_name,
      'column_name', kcu.column_name,
      'foreign_table', ccu.table_name,
      'foreign_column', ccu.column_name
    )) AS foreign_keys
  FROM information_schema.table_constraints tc
  JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
  JOIN information_schema.constraint_column_usage ccu
    ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
  WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema IN ('public', 'auth_private')
  GROUP BY tc.table_schema, tc.table_name
),
policies AS (
  SELECT
    schemaname AS table_schema,
    tablename AS table_name,
    json_agg(json_build_object(
      'policy_name', policyname,
      'roles', roles,
      'cmd', cmd,
      'qual', qual,
      'with_check', with_check
    )) AS policies
  FROM pg_policies
  WHERE schemaname IN ('public', 'auth_private')
  GROUP BY schemaname, tablename
),
grants AS (
  SELECT
    table_schema,
    table_name,
    json_agg(json_build_object(
      'grantee', grantee,
      'privilege_type', privilege_type
    )) AS grants
  FROM information_schema.role_table_grants
  WHERE table_schema IN ('public', 'auth_private')
    AND grantee IN ('anon', 'authenticated', 'service_role', 'public')
  GROUP BY table_schema, table_name
)
SELECT 
  ti.table_schema,
  ti.table_name,
  ti.rls_enabled,
  ti.rls_forced,
  COALESCE(ci.has_client_id, false) AS has_client_id,
  COALESCE(p.policies, '[]'::json) AS policies,
  COALESCE(g.grants, '[]'::json) AS grants,
  COALESCE(f.foreign_keys, '[]'::json) AS foreign_keys
FROM tables_info ti
LEFT JOIN columns_info ci ON ci.table_schema = ti.table_schema AND ci.table_name = ti.table_name
LEFT JOIN policies p ON p.table_schema = ti.table_schema AND p.table_name = ti.table_name
LEFT JOIN grants g ON g.table_schema = ti.table_schema AND g.table_name = ti.table_name
LEFT JOIN fks f ON f.table_schema = ti.table_schema AND f.table_name = ti.table_name
ORDER BY ti.table_schema, ti.table_name;
