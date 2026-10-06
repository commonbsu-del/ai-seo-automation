SELECT table_schema, table_name 
FROM information_schema.tables 
WHERE table_schema IN ('public', 'auth_private') 
ORDER BY table_schema, table_name;
