SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name IN ('seo_keyword_opportunities', 'seo_tasks', 'seo_task_history', 'seo_approvals', 'seo_approval_history', 'seo_findings')
ORDER BY table_name, ordinal_position;
