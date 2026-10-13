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

async function inspectDetail() {
  const { data: row, error } = await adminClient
    .from('seo_reports')
    .select('*')
    .eq('id', 'd0d944ec-f586-4828-8dd7-f601fa041525')
    .single();

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('gsc_metrics:', JSON.stringify(row.gsc_metrics, null, 2));
  console.log('manager_summary:', JSON.stringify(row.manager_summary, null, 2));
  console.log('ranking_metrics winners sample:', row.ranking_metrics?.winners?.slice(0, 2));
  console.log('ranking_metrics losers sample:', row.ranking_metrics?.losers?.slice(0, 2));
}

inspectDetail().catch(console.error);
