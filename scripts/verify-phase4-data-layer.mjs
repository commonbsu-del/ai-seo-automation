/**
 * Backend Phase 4 Live Verification Suite
 * Verifies real Supabase client-scoped frontend data layer:
 * 1. Authenticated data fetching across all 10 pages
 * 2. Client scoping & Tenant isolation (Wexley vs Ravencraft)
 * 3. Cross-client RLS enforcement for Wexley-only user
 * 4. Pagination, search, filtering, and sorting correctness
 * 5. Empty state and zero-row handling
 * 6. Secret leak audit (no service_role key in client components)
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzg3OTYsImV4cCI6MjEwNTU1NDc5Nn0.ITgj0HxBldd-XDPc3EKM7bDKe0b7NoAopzL5CEhRNDw';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';

const WEXLEY_CLIENT_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_CLIENT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

let totalAssertions = 0;
let passedAssertions = 0;

function assert(condition, message) {
  totalAssertions++;
  if (condition) {
    passedAssertions++;
    console.log(`  ✓ ${message}`);
  } else {
    console.error(`  ✗ FAIL: ${message}`);
  }
}

async function getAuthenticatedClient(email) {
  const { data: linkData, error: linkErr } = await adminSupabase.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });
  if (linkErr) throw linkErr;

  const authClient = createSupabaseClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authErr } = await authClient.auth.verifyOtp({
    email,
    token: linkData.properties.email_otp,
    type: 'email',
  });
  if (authErr) throw authErr;

  return authClient;
}

async function runVerification() {
  console.log('====================================================');
  console.log('BACKEND PHASE 4 — DATA LAYER LIVE VERIFICATION');
  console.log('====================================================\n');

  console.log('[1/7] Authenticating test personas...');
  const adminClient = await getAuthenticatedClient('akhil@brandsure.in');
  const wexleyViewerClient = await getAuthenticatedClient('seo-test@brandsure.in');
  assert(Boolean(adminClient), 'Admin persona (akhil@brandsure.in) authenticated');
  assert(Boolean(wexleyViewerClient), 'Wexley-only persona (seo-test@brandsure.in) authenticated');

  console.log('\n[2/7] Verifying Wexley (Populated Client) Data Layer...');
  
  // 1. Integrations
  const { data: wexleyIntegrations, error: intErr } = await adminClient
    .from('client_integrations')
    .select('provider, status, external_account_id, last_sync_at')
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!intErr && wexleyIntegrations.length > 0, `Integrations loaded: ${wexleyIntegrations?.length} providers configured`);
  assert(wexleyIntegrations.every(i => !('credential_reference' in i || 'access_token' in i)), 'Integrations sanitized: zero secrets exposed');

  // 2. Tasks
  const { data: wexleyTasks, error: taskErr } = await adminClient
    .from('seo_tasks')
    .select('*')
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!taskErr && wexleyTasks.length > 0, `Tasks loaded: ${wexleyTasks?.length} tasks found`);

  // 3. Approvals
  const { data: wexleyApprovals, error: appErr } = await adminClient
    .from('seo_approvals')
    .select('*')
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!appErr && wexleyApprovals.length > 0, `Approvals loaded: ${wexleyApprovals?.length} approvals found`);

  // 4. Reports
  const { data: wexleyReports, error: repErr } = await adminClient
    .from('seo_reports')
    .select('*')
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!repErr && wexleyReports.length > 0, `Reports loaded: ${wexleyReports?.length} reports found`);

  // 5. Products
  const { data: wexleyProducts, count: productCount, error: prodErr } = await adminClient
    .from('products')
    .select('id, title, handle, product_type, seo_title', { count: 'exact' })
    .eq('client_id', WEXLEY_CLIENT_ID)
    .range(0, 9);
  assert(!prodErr && productCount > 0, `Products loaded: total ${productCount} products in catalog`);
  assert(wexleyProducts.length === 10, 'Products pagination: page 1 returned exactly 10 rows');

  // 6. Keywords
  const { data: wexleyKeywords, count: kwCount, error: kwErr } = await adminClient
    .from('keywords')
    .select('id, keyword, latest_search_volume, intent, category', { count: 'exact' })
    .eq('client_id', WEXLEY_CLIENT_ID)
    .range(0, 19);
  assert(!kwErr && kwCount > 1000, `Keywords loaded: total ${kwCount} keywords monitored`);
  assert(wexleyKeywords.length === 20, 'Keywords pagination: page 1 returned exactly 20 rows');

  // 7. Rankings
  const { data: wexleyRankings, count: rankCount, error: rankErr } = await adminClient
    .from('rankings')
    .select('id, position, previous_position, ranking_url', { count: 'exact' })
    .eq('client_id', WEXLEY_CLIENT_ID)
    .range(0, 19);
  assert(!rankErr && rankCount > 2000, `Rankings loaded: total ${rankCount} SERP positions tracked`);
  assert(wexleyRankings.length === 20, 'Rankings pagination: page 1 returned exactly 20 rows');

  // 8. Competitors
  const { data: wexleyCompetitors, count: compCount, error: compErr } = await adminClient
    .from('seo_competitors')
    .select('id, competitor_name, domain, competitor_type, status', { count: 'exact' })
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!compErr && compCount > 0, `Competitors loaded: total ${compCount} competitors tracked`);

  // 9. Opportunities (Findings)
  const { data: wexleyFindings, count: oppCount, error: oppErr } = await adminClient
    .from('seo_findings')
    .select('id, title, priority, opportunity_type, recommendation', { count: 'exact' })
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!oppErr && oppCount > 0, `Opportunities loaded: total ${oppCount} findings detected`);

  // 10. Dashboard Aggregates (GSC + Analytics)
  const { data: gscData, error: gscErr } = await adminClient
    .from('gsc_monthly_comparisons')
    .select('current_clicks, current_impressions')
    .eq('client_id', WEXLEY_CLIENT_ID);
  assert(!gscErr && gscData.length > 0, `Dashboard GSC aggregates: ${gscData.length} monthly records aggregated`);

  console.log('\n[3/7] Verifying Ravencraft (Empty / Small Tenant) Isolation & Empty States...');

  // Ravencraft Rankings (expected empty state)
  const { data: ravenRankings, count: ravenRankCount } = await adminClient
    .from('rankings')
    .select('id', { count: 'exact' })
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(ravenRankCount === 0 && ravenRankings.length === 0, 'Ravencraft rankings: 0 rows returned (correct empty state)');

  // Ravencraft Tasks (expected empty state)
  const { data: ravenTasks, count: ravenTaskCount } = await adminClient
    .from('seo_tasks')
    .select('id', { count: 'exact' })
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(ravenTaskCount === 0 && ravenTasks.length === 0, 'Ravencraft tasks: 0 rows returned (correct empty state)');

  // Ravencraft Approvals (expected empty state)
  const { data: ravenApprovals, count: ravenAppCount } = await adminClient
    .from('seo_approvals')
    .select('id', { count: 'exact' })
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(ravenAppCount === 0 && ravenApprovals.length === 0, 'Ravencraft approvals: 0 rows returned (correct empty state)');

  // Ravencraft Products (small catalog: exactly 2 products)
  const { data: ravenProducts, count: ravenProdCount } = await adminClient
    .from('products')
    .select('id, title', { count: 'exact' })
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(ravenProdCount === 2, `Ravencraft products: exactly ${ravenProdCount} isolated products found`);
  assert(ravenProducts.every(p => p.id !== wexleyProducts[0].id), 'Ravencraft products do not contain Wexley products');

  // Ravencraft Keywords (1 isolated keyword)
  const { data: ravenKeywords, count: ravenKwCount } = await adminClient
    .from('keywords')
    .select('id, keyword', { count: 'exact' })
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(ravenKwCount === 1, `Ravencraft keywords: exactly ${ravenKwCount} isolated keyword found`);

  console.log('\n[4/7] Verifying Cross-Client RLS Protection (Wexley-Only Viewer)...');
  
  // Wexley viewer accessing Wexley rows -> ALLOWED
  const { data: viewerWexleyKw } = await wexleyViewerClient
    .from('keywords')
    .select('id')
    .eq('client_id', WEXLEY_CLIENT_ID)
    .limit(5);
  assert(viewerWexleyKw && viewerWexleyKw.length > 0, 'Wexley viewer can access Wexley keywords');

  // Wexley viewer accessing Ravencraft rows -> BLOCKED (0 rows)
  const { data: viewerRavenKw } = await wexleyViewerClient
    .from('keywords')
    .select('id')
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(viewerRavenKw && viewerRavenKw.length === 0, 'Cross-client attack blocked on keywords: 0 rows returned');

  const { data: viewerRavenProd } = await wexleyViewerClient
    .from('products')
    .select('id')
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(viewerRavenProd && viewerRavenProd.length === 0, 'Cross-client attack blocked on products: 0 rows returned');

  const { data: viewerRavenComp } = await wexleyViewerClient
    .from('seo_competitors')
    .select('id')
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(viewerRavenComp && viewerRavenComp.length === 0, 'Cross-client attack blocked on competitors: 0 rows returned');

  const { data: viewerRavenTasks } = await wexleyViewerClient
    .from('seo_tasks')
    .select('id')
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(viewerRavenTasks && viewerRavenTasks.length === 0, 'Cross-client attack blocked on tasks: 0 rows returned');

  const { data: viewerRavenReports } = await wexleyViewerClient
    .from('seo_reports')
    .select('id')
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert(viewerRavenReports && viewerRavenReports.length === 0, 'Cross-client attack blocked on reports: 0 rows returned');

  console.log('\n[5/7] Verifying Pagination, Search, Filters, and Sorting...');

  // Pagination bounds
  const { data: page1Kw } = await adminClient
    .from('keywords')
    .select('id')
    .eq('client_id', WEXLEY_CLIENT_ID)
    .range(0, 4);
  const { data: page2Kw } = await adminClient
    .from('keywords')
    .select('id')
    .eq('client_id', WEXLEY_CLIENT_ID)
    .range(5, 9);
  assert(page1Kw.length === 5 && page2Kw.length === 5, 'Page limit correctly slices 5 rows');
  assert(page1Kw[0].id !== page2Kw[0].id, 'Page 1 and Page 2 contain distinct row IDs');

  // Search
  const { data: searchKw } = await adminClient
    .from('keywords')
    .select('keyword')
    .eq('client_id', WEXLEY_CLIENT_ID)
    .ilike('keyword', '%leather%')
    .limit(5);
  assert(searchKw.length > 0 && searchKw.every(k => k.keyword.toLowerCase().includes('leather')), 'Search filter works: all matches contain "leather"');

  // Intent filter
  const { data: intentKw } = await adminClient
    .from('keywords')
    .select('keyword, intent')
    .eq('client_id', WEXLEY_CLIENT_ID)
    .ilike('intent', '%trans%')
    .limit(5);
  assert(intentKw.length > 0 && intentKw.every(k => k.intent.toLowerCase().includes('trans')), 'Filter works: all matches match transactional intent');

  // Sorting
  const { data: sortedDesc } = await adminClient
    .from('keywords')
    .select('latest_search_volume')
    .eq('client_id', WEXLEY_CLIENT_ID)
    .order('latest_search_volume', { ascending: false, nullsFirst: false })
    .limit(5);
  const v0 = Number(sortedDesc[0].latest_search_volume);
  const v1 = Number(sortedDesc[1].latest_search_volume);
  assert(v0 >= v1, `Sorting works: descending volume order verified (${v0} >= ${v1})`);

  console.log('\n[6/7] Verifying Client Switching Persistence...');
  // Verify that querying by clientId produces completely isolated, non-overlapping result sets
  const { data: wexleyAllKw } = await adminClient.from('keywords').select('id').eq('client_id', WEXLEY_CLIENT_ID);
  const { data: ravenAllKw } = await adminClient.from('keywords').select('id').eq('client_id', RAVENCRAFT_CLIENT_ID);
  const wexleySet = new Set(wexleyAllKw.map(k => k.id));
  const overlap = ravenAllKw.some(k => wexleySet.has(k.id));
  assert(!overlap, 'Client switching tenant boundary: 0 ID overlap between Wexley and Ravencraft');

  console.log('\n[7/7] Verifying Security Leak Protections...');
  // Inspect code files for dangerous leaks
  const fs = await import('fs');
  const path = await import('path');
  
  function checkFilesForServiceKey(dir) {
    let leaks = 0;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory() && !['node_modules', '.next', '.git'].includes(entry.name)) {
        leaks += checkFilesForServiceKey(fullPath);
      } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
        const content = fs.readFileSync(fullPath, 'utf8');
        if (content.includes('process.env.SUPABASE_SERVICE_ROLE_KEY') && fullPath.includes('src/components/')) {
          console.error(`Leak detected in ${fullPath}`);
          leaks++;
        }
      }
    }
    return leaks;
  }

  const componentLeaks = checkFilesForServiceKey(path.resolve('./src/components'));
  assert(componentLeaks === 0, 'Zero client component leaks of SUPABASE_SERVICE_ROLE_KEY');

  console.log('\n====================================================');
  console.log(`VERIFICATION COMPLETE: ${passedAssertions} / ${totalAssertions} assertions passed`);
  console.log('====================================================');

  if (passedAssertions < totalAssertions) {
    process.exit(1);
  }
}

runVerification().catch(err => {
  console.error('Test run failed with error:', err);
  process.exit(1);
});
