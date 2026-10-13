import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function checkFindings() {
  const { data, count, error } = await supabase.from('seo_findings').select('*', { count: 'exact' });
  console.log('seo_findings count:', count, 'err:', error?.message);
  if (data && data.length > 0) {
    console.log('first finding columns:', Object.keys(data[0]));
    const agents = {};
    data.forEach(f => {
      const a = f.created_by_agent || f.source || f.source_agent || 'unknown';
      agents[a] = (agents[a] || 0) + 1;
    });
    console.log('finding agent breakdown:', agents);
  }
}

checkFindings();
