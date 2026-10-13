import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function findUpstreamSources() {
  console.log('=== CHECKING UPSTREAM SOURCES IN DATABASE ===');

  // Check sync_runs or agent_runs
  const { data: runs } = await supabase.from('sync_runs').select('sync_type, source, status').limit(20);
  console.log('sync_runs sources:', runs);

  // Check seo_findings
  const { data: findings } = await supabase.from('seo_findings').select('id, source_agent, agent_type, finding_type, client_id').limit(100);
  console.log('seo_findings count:', findings?.length);
  const fAgents = {};
  findings?.forEach(f => {
    const k = `${f.source_agent || f.agent_type || 'none'} (${f.finding_type})`;
    fAgents[k] = (fAgents[k] || 0) + 1;
  });
  console.log('seo_findings breakdown:', fAgents);

  // Check seo_tasks
  const { data: tasks } = await supabase.from('seo_tasks').select('id, source_agent, created_by_agent, task_type, client_id');
  console.log('seo_tasks count:', tasks?.length);
  const tAgents = {};
  tasks?.forEach(t => {
    const k = `${t.source_agent || t.created_by_agent || 'none'} (${t.task_type})`;
    tAgents[k] = (tAgents[k] || 0) + 1;
  });
  console.log('seo_tasks breakdown:', tAgents);

  // Check seo_approvals
  const { data: approvals } = await supabase.from('seo_approvals').select('id, requested_by_agent, approval_type, status, client_id');
  console.log('seo_approvals count:', approvals?.length);
  const aAgents = {};
  approvals?.forEach(a => {
    const k = `${a.requested_by_agent || 'none'} (${a.approval_type}) [${a.status}]`;
    aAgents[k] = (aAgents[k] || 0) + 1;
  });
  console.log('seo_approvals breakdown:', aAgents);

  // Check seo_keyword_opportunities
  const { data: kwOpps } = await supabase.from('seo_keyword_opportunities').select('id, opportunity_type, priority, client_id, n8n_execution_id');
  console.log('seo_keyword_opportunities count:', kwOpps?.length);
  const kwTypes = {};
  kwOpps?.forEach(k => {
    kwTypes[k.opportunity_type] = (kwTypes[k.opportunity_type] || 0) + 1;
  });
  console.log('seo_keyword_opportunities types:', kwTypes);
}

findUpstreamSources();
