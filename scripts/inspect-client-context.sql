SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'client_context' 
ORDER BY ordinal_position;

SELECT * FROM client_context LIMIT 5;
