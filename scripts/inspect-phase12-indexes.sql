SELECT 
  tablename, 
  indexname, 
  indexdef 
FROM pg_indexes 
WHERE schemaname = 'public' 
  AND tablename IN ('seo_tasks', 'seo_task_history', 'seo_approvals', 'seo_approval_history', 'seo_keyword_opportunities')
ORDER BY tablename, indexname;
