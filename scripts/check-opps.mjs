import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function run() {
  const { data, count, error } = await supabase.from('seo_keyword_opportunities').select('*', { count: 'exact' });
  console.log('seo_keyword_opportunities count:', count, 'err:', error?.message);
  if (data && data.length > 0) {
    console.log('first row keys:', Object.keys(data[0]));
    console.log('sample row:', JSON.stringify(data[0], null, 2));
  }

  // Also check seo_opportunities directly
  const { data: oData, count: oCount, error: oError } = await supabase.from('seo_opportunities').select('*', { count: 'exact' });
  console.log('seo_opportunities count:', oCount, 'err:', oError?.message);

  // Check all tables in public schema
  const { data: tables, error: tErr } = await supabase.rpc('get_tables');
  console.log('rpc get_tables err:', tErr?.message);
}

run();
