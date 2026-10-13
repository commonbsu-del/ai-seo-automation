SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND (table_name LIKE '%opportunit%' OR table_name LIKE '%task%' OR table_name LIKE '%approval%' OR table_name LIKE '%finding%')
ORDER BY table_name;
