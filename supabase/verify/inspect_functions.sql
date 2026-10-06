SELECT 
    n.nspname AS schema_name,
    p.proname AS function_name,
    pg_get_function_identity_arguments(p.oid) as arguments,
    CASE WHEN p.prosecdef THEN 'SECURITY DEFINER' ELSE 'SECURITY INVOKER' END AS security_type,
    r.rolname AS owner,
    prosrc AS source_code
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
JOIN pg_roles r ON r.oid = p.proowner
WHERE n.nspname IN ('public', 'auth_private')
  AND p.proname IN ('has_client_access', 'is_platform_admin', 'can_manage_client_users', 'get_user_client_role', 'handle_new_user');
