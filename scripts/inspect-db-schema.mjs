import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function inspectSchema() {
  console.log('Inspecting public schema tables...');

  // Fallback query via raw postgres through an admin query or querying information_schema
  // We can query pg_tables or known tables directly
  const knownTables = [
    'clients', 'profiles', 'client_members', 'client_context', 'client_integrations', 'client_settings',
    'collections', 'pages', 'products',
    'keywords', 'keyword_metrics', 'keyword_clusters', 'keyword_cluster_members', 'keyword_imports',
    'keyword_product_mapping', 'keyword_sources',
    'seo_keyword_ideas', 'seo_keyword_metrics', 'seo_keyword_opportunities',
    'rankings', 'seo_rankings',
    'competitors', 'competitor_snapshots',
    'seo_competitors', 'seo_competitor_urls', 'seo_competitor_keywords', 'seo_competitor_snapshots', 'seo_competitor_keyword_snapshots',
    'page_analytics', 'gsc_monthly_comparisons',
    'seo_serp_results', 'seo_serp_related_searches', 'seo_paa_questions',
    'seo_findings', 'seo_actions',
    'seo_tasks', 'seo_task_history',
    'seo_approvals', 'seo_approval_history',
    'seo_reports',
    'agent_jobs', 'agent_runs', 'sync_runs', 'workflow_errors',
    'seo_api_cost_log',
    'seo_manager_requests', 'seo_manager_notifications'
  ];

  const results = [];

  for (const table of knownTables) {
    try {
      const { data, count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        results.push({ table, exists: false, error: error.message });
      } else {
        // Sample 1 row if count > 0 to see columns
        let sampleCols = [];
        if (count > 0) {
          const { data: sample } = await supabase.from(table).select('*').limit(1);
          if (sample && sample[0]) {
            sampleCols = Object.keys(sample[0]);
          }
        } else {
          // Attempt an insert-dry or select single empty to get columns
          const { data: sample } = await supabase.from(table).select('*').limit(1);
          if (sample && sample[0]) {
            sampleCols = Object.keys(sample[0]);
          }
        }
        results.push({ table, exists: true, count, sampleCols });
      }
    } catch (e) {
      results.push({ table, exists: false, error: e.message });
    }
  }

  console.log(JSON.stringify(results, null, 2));
}

inspectSchema();
