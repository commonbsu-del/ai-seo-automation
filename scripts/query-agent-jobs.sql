SELECT id, client_id, agent_type, job_type, priority, status, started_at, completed_at, created_at, error_message
FROM public.agent_jobs
ORDER BY created_at DESC
LIMIT 10;
