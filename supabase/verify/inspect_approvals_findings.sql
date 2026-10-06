SELECT 
    table_name, 
    column_name, 
    data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('seo_approvals', 'seo_findings', 'seo_competitors', 'keyword_clusters')
ORDER BY table_name, ordinal_position;
