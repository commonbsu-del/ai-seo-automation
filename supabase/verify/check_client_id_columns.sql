SELECT 
    table_name,
    EXISTS (
        SELECT 1 
        FROM information_schema.columns c 
        WHERE c.table_schema = 'public' 
          AND c.table_name = t.table_name 
          AND c.column_name = 'client_id'
    ) as has_client_id
FROM (
    VALUES 
    ('keywords'),
    ('keyword_metrics'),
    ('rankings'),
    ('products'),
    ('collections'),
    ('pages'),
    ('seo_competitors'),
    ('seo_competitor_urls'),
    ('seo_competitor_keywords'),
    ('seo_findings'),
    ('seo_keyword_opportunities'),
    ('seo_tasks'),
    ('seo_task_history'),
    ('seo_approvals'),
    ('seo_approval_history'),
    ('seo_reports'),
    ('client_integrations'),
    ('sync_runs'),
    ('page_analytics'),
    ('gsc_monthly_comparisons')
) as t(table_name)
ORDER BY table_name;
