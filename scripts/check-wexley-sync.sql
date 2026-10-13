SELECT source, sync_type, status, started_at, completed_at, records_processed
FROM sync_runs
WHERE client_id = '9ec63a40-2e55-4a09-b85a-fef2cd94faee'
ORDER BY started_at DESC
LIMIT 10;
