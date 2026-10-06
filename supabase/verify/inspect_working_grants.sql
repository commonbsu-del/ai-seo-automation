SELECT 
    table_name,
    grantee,
    privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('keywords', 'rankings', 'products', 'page_analytics', 'gsc_monthly_comparisons', 'client_integrations', 'sync_runs')
  AND grantee IN ('authenticated', 'service_role')
ORDER BY table_name, grantee, privilege_type;
