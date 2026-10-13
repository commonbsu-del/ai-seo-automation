SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND (table_name LIKE '%job%' OR table_name LIKE '%queue%' OR table_name LIKE '%run%' OR table_name LIKE '%agent%')
ORDER BY table_name;
