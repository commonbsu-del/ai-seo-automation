SELECT id, client_id, workflow_name, agent_type, status, started_at, completed_at, error_message, n8n_execution_id
FROM public.agent_runs
ORDER BY started_at DESC
LIMIT 10;
