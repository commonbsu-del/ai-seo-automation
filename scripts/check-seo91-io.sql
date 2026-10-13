SELECT id, workflow_name, status, input_json, output_json
FROM public.agent_runs
WHERE workflow_name = 'SEO-91 Agent Job Queue'
ORDER BY started_at DESC
LIMIT 2;
