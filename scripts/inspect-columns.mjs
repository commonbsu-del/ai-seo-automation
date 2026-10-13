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

async function inspectColumns() {
  const { data: taskRow } = await adminClient.from('seo_tasks').select('*').limit(1);
  console.log('seo_tasks columns:', taskRow && taskRow[0] ? Object.keys(taskRow[0]) : 'empty table');

  const { data: approvalRow } = await adminClient.from('seo_approvals').select('*').limit(1);
  console.log('seo_approvals columns:', approvalRow && approvalRow[0] ? Object.keys(approvalRow[0]) : 'empty table');

  const { data: oppRow } = await adminClient.from('seo_opportunities').select('*').limit(1);
  console.log('seo_opportunities columns:', oppRow && oppRow[0] ? Object.keys(oppRow[0]) : 'empty table');
}

inspectColumns().catch(console.error);
