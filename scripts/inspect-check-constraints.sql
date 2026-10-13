SELECT 
  tc.table_name,
  tc.constraint_name,
  cc.check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.table_name IN ('seo_tasks', 'seo_task_history', 'seo_approvals', 'seo_approval_history')
ORDER BY tc.table_name, tc.constraint_name;
