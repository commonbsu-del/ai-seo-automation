SELECT id, source, sync_type, metadata
FROM sync_runs
WHERE source IN ('google_search_console', 'shopify_api')
ORDER BY started_at DESC
LIMIT 5;
