import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = Object.fromEntries(
  fs.readFileSync('.env.local', 'utf8')
    .split('\n')
    .filter(l => l.includes('='))
    .map(l => {
      const idx = l.indexOf('=');
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
);

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const WEXLEY_CLIENT_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_CLIENT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

async function getClientForUser(email) {
  const { data: linkData } = await adminSupabase.auth.admin.generateLink({ type: 'magiclink', email });
  const { data: authData } = await anonSupabase.auth.verifyOtp({
    email,
    token: linkData.properties.email_otp,
    type: 'email'
  });
  const userClient = createSupabaseClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } }
  });
  return { user: authData.user, client: userClient };
}

async function main() {
  const { client: viewerClient } = await getClientForUser('seo-test@brandsure.in');

  const tables = ['seo_competitors', 'seo_competitor_urls', 'seo_competitor_keywords', 'seo_findings', 'sync_runs'];
  console.log('--- Testing RLS for Wexley Viewer ---');
  for (const t of tables) {
    const { count: wexCount, error: wexErr } = await viewerClient.from(t).select('*', { count: 'exact', head: true }).eq('client_id', WEXLEY_CLIENT_ID);
    const { count: ravCount, error: ravErr } = await viewerClient.from(t).select('*', { count: 'exact', head: true }).eq('client_id', RAVENCRAFT_CLIENT_ID);
    console.log(`[${t}] Wexley count: ${wexCount} (err: ${wexErr?.message || 'none'}), Ravencraft (must be 0): ${ravCount} (err: ${ravErr?.message || 'none'})`);
  }
}

main().catch(console.error);
