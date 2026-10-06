SELECT n.nspname, p.proname, p.prosecdef 
FROM pg_proc p 
JOIN pg_namespace n ON n.oid = p.pronamespace 
WHERE p.proname = 'has_client_access';
