SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd, 
  qual, 
  with_check
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename IN ('seo_tasks', 'seo_task_history', 'seo_approvals', 'seo_approval_history', 'seo_findings', 'seo_keyword_opportunities')
ORDER BY tablename, policyname;
