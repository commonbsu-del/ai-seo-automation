-- Counts for all tables in public schema
SELECT 
    schemaname, 
    relname as table_name, 
    n_live_tup as live_rows
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY n_live_tup DESC, relname ASC;
