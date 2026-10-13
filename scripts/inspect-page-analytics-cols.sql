SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'page_analytics'
ORDER BY ordinal_position;
