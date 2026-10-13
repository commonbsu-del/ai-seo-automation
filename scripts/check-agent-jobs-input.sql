SELECT id, agent_type, job_type, priority, status, input_data
FROM public.agent_jobs
ORDER BY created_at DESC
LIMIT 5;
