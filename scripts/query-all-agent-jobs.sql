SELECT id, client_id, agent_type, job_type, priority, status, created_at, started_at, completed_at, error_message, agent_run_id
FROM public.agent_jobs
ORDER BY created_at DESC;
