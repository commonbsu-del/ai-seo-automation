SELECT 
    table_name, 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
    'keyword_clusters', 
    'keyword_cluster_members', 
    'seo_competitors', 
    'seo_competitor_urls', 
    'seo_findings', 
    'seo_tasks', 
    'seo_approvals', 
    'seo_reports', 
    'seo_keyword_opportunities'
  )
ORDER BY table_name, ordinal_position;
