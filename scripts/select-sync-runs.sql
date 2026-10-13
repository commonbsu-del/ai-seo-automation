SELECT id, client_id, source, sync_type, status, started_at, completed_at, records_processed, error_message
FROM sync_runs
ORDER BY started_at DESC
LIMIT 10;
