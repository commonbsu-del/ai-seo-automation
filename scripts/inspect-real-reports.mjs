import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

if (fs.existsSync('.env.local')) {
  const content = fs.readFileSync('.env.local', 'utf-8');
  content.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  });
}

const adminClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function inspectRow() {
  const { data: rows, error } = await adminClient
    .from('seo_reports')
    .select('*')
    .eq('client_id', '9ec63a40-2e55-4a09-b85a-fef2cd94faee')
    .order('generated_at', { ascending: false });

  if (error) {
    console.error('Error fetching rows:', error);
    return;
  }

  console.log(`Found ${rows.length} reports for Wexley:`);
  for (const r of rows) {
    console.log(`\n--- Report ${r.id} (${r.report_type}: ${r.period_start} to ${r.period_end}) ---`);
    console.log('generated_at:', r.generated_at);
    console.log('generated_by:', r.generated_by);
    console.log('data_quality keys:', r.data_quality ? Object.keys(r.data_quality) : null);
    console.log('data_quality overall_status:', r.data_quality?.overall_status);
    console.log('manager_summary:', r.manager_summary?.headline);
    console.log('gsc_metrics keys:', r.gsc_metrics ? Object.keys(r.gsc_metrics) : null);
    console.log('ranking_metrics keys:', r.ranking_metrics ? Object.keys(r.ranking_metrics) : null);
    console.log('ranking_metrics winners:', r.ranking_metrics?.winners?.length);
    console.log('ranking_metrics losers:', r.ranking_metrics?.losers?.length);
    console.log('keyword_opportunities:', Array.isArray(r.keyword_opportunities) ? r.keyword_opportunities.length : typeof r.keyword_opportunities);
    console.log('product_seo_issues:', Array.isArray(r.product_seo_issues) ? r.product_seo_issues.length : typeof r.product_seo_issues);
    console.log('competitor_changes:', Array.isArray(r.competitor_changes) ? r.competitor_changes.length : typeof r.competitor_changes);
    console.log('task_metrics:', r.task_metrics);
  }
}

inspectRow().catch(console.error);
