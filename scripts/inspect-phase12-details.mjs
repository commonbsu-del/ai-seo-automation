import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function inspect() {
  console.log('=== INSPECTING PHASE 12 TABLES ===');
  
  // 1. seo_keyword_opportunities
  const { data: oppSample, error: oppErr } = await supabase.from('seo_keyword_opportunities').select('*').limit(2);
  console.log('\n--- seo_keyword_opportunities ---');
  if (oppErr) console.log('Error:', oppErr);
  else {
    console.log('Count:', oppSample.length);
    if (oppSample.length > 0) {
      console.log('Columns:', Object.keys(oppSample[0]));
      console.log('Sample row:', JSON.stringify(oppSample[0], null, 2));
    }
  }

  // 2. Check if seo_opportunities exists
  const { data: seoOpp, error: seoOppErr } = await supabase.from('seo_opportunities').select('*').limit(1);
  console.log('\n--- seo_opportunities ---');
  if (seoOppErr) console.log('Error:', seoOppErr.message, seoOppErr.code);
  else console.log('Exists! Columns:', Object.keys(seoOpp[0] || {}));

  // 3. seo_tasks
  const { data: taskSample, error: taskErr } = await supabase.from('seo_tasks').select('*').limit(2);
  console.log('\n--- seo_tasks ---');
  if (taskErr) console.log('Error:', taskErr);
  else {
    console.log('Count:', taskSample.length);
    if (taskSample.length > 0) {
      console.log('Columns:', Object.keys(taskSample[0]));
      console.log('Sample row:', JSON.stringify(taskSample[0], null, 2));
    }
  }

  // 4. seo_task_history
  const { data: taskHistSample, error: taskHistErr } = await supabase.from('seo_task_history').select('*').limit(2);
  console.log('\n--- seo_task_history ---');
  if (taskHistErr) console.log('Error:', taskHistErr);
  else {
    console.log('Count:', taskHistSample.length);
    if (taskHistSample.length > 0) {
      console.log('Columns:', Object.keys(taskHistSample[0]));
      console.log('Sample row:', JSON.stringify(taskHistSample[0], null, 2));
    }
  }

  // 5. seo_approvals
  const { data: appSample, error: appErr } = await supabase.from('seo_approvals').select('*').limit(2);
  console.log('\n--- seo_approvals ---');
  if (appErr) console.log('Error:', appErr);
  else {
    console.log('Count:', appSample.length);
    if (appSample.length > 0) {
      console.log('Columns:', Object.keys(appSample[0]));
      console.log('Sample row:', JSON.stringify(appSample[0], null, 2));
    }
  }

  // 6. seo_approval_history
  const { data: appHistSample, error: appHistErr } = await supabase.from('seo_approval_history').select('*').limit(2);
  console.log('\n--- seo_approval_history ---');
  if (appHistErr) console.log('Error:', appHistErr);
  else {
    console.log('Count:', appHistSample.length);
    if (appHistSample.length > 0) {
      console.log('Columns:', Object.keys(appHistSample[0]));
      console.log('Sample row:', JSON.stringify(appHistSample[0], null, 2));
    }
  }

  // 7. Check source breakdown across findings & tasks & keyword_opportunities
  const { data: oppSources } = await supabase.from('seo_keyword_opportunities').select('source_agent, opportunity_type');
  console.log('\nseo_keyword_opportunities types:', oppSources);

  const { data: findingSources } = await supabase.from('seo_findings').select('finding_type, source_agent, status');
  const findingCounts = {};
  findingSources?.forEach(f => {
    const k = `${f.source_agent || 'unknown'} | ${f.finding_type}`;
    findingCounts[k] = (findingCounts[k] || 0) + 1;
  });
  console.log('\nseo_findings breakdown:', findingCounts);
}

inspect();
