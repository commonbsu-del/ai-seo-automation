import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzg3OTYsImV4cCI6MjEwNTU1NDc5Nn0.ITgj0HxBldd-XDPc3EKM7bDKe0b7NoAopzL5CEhRNDw';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';
const PUBLISHABLE_KEY = 'sb_publishable_tURRm5BBC5VNq73y2kPlxw_J4CqYj3c';

const WEXLEY_CLIENT_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_CLIENT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

async function getClientForUser(email) {
  const { data: linkData } = await adminSupabase.auth.admin.generateLink({ type: 'magiclink', email });
  const { data: authData } = await anonSupabase.auth.verifyOtp({ email, token: linkData.properties.email_otp, type: 'email' });
  const userClient = createSupabaseClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } }
  });
  return { user: authData.user, client: userClient };
}

async function testRls() {
  console.log('Testing RLS policies with authenticated users...');
  
  const { client: adminClient } = await getClientForUser('akhil@brandsure.in');
  const { client: viewerClient } = await getClientForUser('seo-test@brandsure.in');

  const tables = [
    'keywords',
    'keyword_metrics',
    'rankings',
    'products',
    'seo_competitors',
    'seo_findings',
    'seo_tasks',
    'seo_approvals',
    'seo_reports',
    'client_integrations',
    'page_analytics',
    'gsc_monthly_comparisons'
  ];

  console.log('\n--- Admin (Wexley & Ravencraft member) ---');
  for (const t of tables) {
    const { count: wexleyCount, error: wexErr } = await adminClient.from(t).select('*', { count: 'exact', head: true }).eq('client_id', WEXLEY_CLIENT_ID);
    const { count: ravenCount, error: ravErr } = await adminClient.from(t).select('*', { count: 'exact', head: true }).eq('client_id', RAVENCRAFT_CLIENT_ID);
    console.log(`[${t}] Wexley: ${wexleyCount} (err: ${wexErr?.message || 'none'}), Ravencraft: ${ravenCount} (err: ${ravErr?.message || 'none'})`);
  }

  console.log('\n--- Viewer (Wexley-ONLY member) ---');
  for (const t of tables) {
    const { count: wexleyCount, error: wexErr } = await viewerClient.from(t).select('*', { count: 'exact', head: true }).eq('client_id', WEXLEY_CLIENT_ID);
    const { count: ravenCount, error: ravErr } = await viewerClient.from(t).select('*', { count: 'exact', head: true }).eq('client_id', RAVENCRAFT_CLIENT_ID);
    console.log(`[${t}] Wexley: ${wexleyCount} (err: ${wexErr?.message || 'none'}), Ravencraft: ${ravenCount} (err: ${ravErr?.message || 'none'})`);
  }
}

testRls().catch(console.error);
