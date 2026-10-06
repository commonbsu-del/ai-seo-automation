-- Columns
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name IN ('clients', 'profiles', 'client_members', 'client_context', 'client_integrations', 'client_settings')
ORDER BY table_name, ordinal_position;
