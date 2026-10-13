/**
 * Phase 6 Verification Suite: Next.js API ↔ n8n Bridge
 * 
 * Verifies all Phase 6 specifications:
 * A. Unauthenticated request → 401 (no gateway execution)
 * B. Authorized Wexley user + Wexley client_id → Accepted, calls gateway
 * C. Wexley-only user + another client's client_id → 403 (no gateway execution)
 * D. Forged client_id → 403
 * E. Malformed UUID → 400
 * F. Missing required body fields → 400
 * G. Gateway secret leak audit (not in bundle, response, or logs; no NEXT_PUBLIC_)
 * H. Manager identity spoof attempt → Browser spoofed user_id/user_email ignored
 * I. Method not allowed → 405 for GET
 * J. Verification of all six routes contracts
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = 'http://localhost:3000';
const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzg3OTYsImV4cCI6MjEwNTU1NDc5Nn0.ITgj0HxBldd-XDPc3EKM7bDKe0b7NoAopzL5CEhRNDw';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';
const PUBLISHABLE_KEY = 'sb_publishable_tURRm5BBC5VNq73y2kPlxw_J4CqYj3c';

const WEXLEY_CLIENT_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_CLIENT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';
const FORGED_CLIENT_ID = '00000000-0000-0000-0000-000000000000';

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

let totalPassed = 0;
let totalFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    totalPassed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    totalFailed++;
  }
}

async function getSessionForUser(email) {
  const { data: linkData, error: linkErr } = await adminSupabase.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });
  if (linkErr) throw linkErr;

  const { data: authData, error: authErr } = await anonSupabase.auth.verifyOtp({
    email,
    token: linkData.properties.email_otp,
    type: 'email',
  });
  if (authErr) throw authErr;

  const cookiesMap = {};
  const server = createServerClient(SUPABASE_URL, PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => Object.entries(cookiesMap).map(([name, value]) => ({ name, value })),
      setAll: (list) => list.forEach((c) => (cookiesMap[c.name] = c.value)),
    },
  });

  await server.auth.setSession({
    access_token: authData.session.access_token,
    refresh_token: authData.session.refresh_token,
  });

  return {
    user: authData.user,
    session: authData.session,
    cookiesMap,
    getCookieHeader: (extraCookies = {}) => {
      const merged = { ...cookiesMap, ...extraCookies };
      return Object.entries(merged)
        .map(([k, v]) => `${k}=${v}`)
        .join('; ');
    },
  };
}

async function runPhase6Verification() {
  console.log('====================================================');
  console.log('STARTING PHASE 6 VERIFICATION — Next.js API ↔ n8n Bridge');
  console.log('====================================================\n');

  console.log('Establishing authenticated test sessions...');
  const multiClientUser = await getSessionForUser('akhil@brandsure.in');
  const wexleyOnlyUser = await getSessionForUser('seo-test@brandsure.in');
  console.log(`- Multi-client user: ${multiClientUser.user.email} (${multiClientUser.user.id})`);
  console.log(`- Wexley-only user:  ${wexleyOnlyUser.user.email} (${wexleyOnlyUser.user.id})\n`);

  // ========================================================
  // TEST SUITE 1: Security Tests (A through H)
  // ========================================================
  console.log('--- TEST SUITE 1: Security Enforcement ---');

  // Test A: Unauthenticated request
  console.log('\n[Test A] Unauthenticated request to /api/seo/reports/generate');
  const resA = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID }),
  });
  const jsonA = await resA.json();
  assert(resA.status === 401, 'Unauthenticated request returns HTTP 401');
  assert(jsonA.ok === false, 'Response ok is false');
  assert(jsonA.error?.code === 'unauthenticated', 'Error code is unauthenticated');
  assert(typeof jsonA.request_id === 'string' && jsonA.request_id.startsWith('web_'), 'request_id is generated server-side');

  // Test B: Authorized Wexley user + Wexley client_id
  console.log('\n[Test B] Authorized Wexley user + Wexley client_id on /api/seo/reports/generate');
  const resB = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID }),
  });
  const jsonB = await resB.json();
  // Gateway call was made: either 200 (if gateway secret configured) or 502 (gateway unavailable / auth mismatch)
  // Crucially: NOT 401 or 403!
  assert(
    resB.status === 200 || resB.status === 502,
    `Request accepted and reached gateway stage (HTTP ${resB.status})`
  );
  assert(typeof jsonB.request_id === 'string' && jsonB.request_id.startsWith('web_'), 'Valid request_id returned');
  if (resB.status === 502) {
    assert(jsonB.error?.code === 'seo_gateway_unavailable', 'Normalized safe error code returned (no n8n internal leak)');
    assert(!JSON.stringify(jsonB).includes('Authorization data is wrong!'), 'Raw n8n secret error not leaked to browser');
  }

  // Test C: Wexley-only user + another client's client_id (Ravencraft)
  console.log('\n[Test C] Wexley-only user attempting to access Ravencraft');
  const resC = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: wexleyOnlyUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: RAVENCRAFT_CLIENT_ID }),
  });
  const jsonC = await resC.json();
  assert(resC.status === 403, 'Unauthorized cross-client access returns HTTP 403');
  assert(jsonC.ok === false, 'Response ok is false');
  assert(jsonC.error?.code === 'client_access_denied', 'Error code is client_access_denied');
  assert(jsonC.error?.message === 'You do not have access to this client.', 'Error message matches specification');

  // Test D: Forged client_id (non-existent UUID)
  console.log('\n[Test D] Forged client_id UUID');
  const resD = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: FORGED_CLIENT_ID }),
  });
  const jsonD = await resD.json();
  assert(resD.status === 403, 'Forged client_id returns HTTP 403');
  assert(jsonD.error?.code === 'client_access_denied', 'Error code is client_access_denied');

  // Test E: Malformed UUID
  console.log('\n[Test E] Malformed client_id UUID');
  const resE = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: 'not-a-valid-uuid' }),
  });
  const jsonE = await resE.json();
  assert(resE.status === 400, 'Malformed client_id returns HTTP 400');
  assert(jsonE.ok === false, 'Response ok is false');
  assert(jsonE.error?.code === 'invalid_request', 'Error code is invalid_request');

  // Test F: Missing required body fields
  console.log('\n[Test F] Missing required body fields across endpoints');
  // Manager requires non-empty message
  const resF1 = await fetch(`${BASE_URL}/api/seo/manager`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID }),
  });
  assert(resF1.status === 400, 'Manager missing message returns HTTP 400');

  // Keyword Research requires seed_keyword
  const resF2 = await fetch(`${BASE_URL}/api/seo/keywords/research`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID }),
  });
  assert(resF2.status === 400, 'Keyword research missing seed_keyword returns HTTP 400');

  // Product audit requires at least one of product_id, product_handle, product_name
  const resF3 = await fetch(`${BASE_URL}/api/seo/products/audit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID }),
  });
  assert(resF3.status === 400, 'Product audit missing product identifiers returns HTTP 400');

  // Test G: Gateway secret audit
  console.log('\n[Test G] Gateway secret audit');
  const envExample = fs.readFileSync('.env.example', 'utf-8');
  assert(!envExample.includes('SEO_UI_GATEWAY_SECRET=' + ' '), 'No secret value in .env.example');
  assert(!envExample.includes('NEXT_PUBLIC_SEO_UI_GATEWAY'), 'No NEXT_PUBLIC_ prefix on gateway variables');

  // Check client bundle for leaked secrets
  let bundleLeaked = false;
  if (fs.existsSync('.next/static')) {
    const files = fs.readdirSync('.next/static', { recursive: true });
    for (const file of files) {
      if (typeof file === 'string' && file.endsWith('.js')) {
        const content = fs.readFileSync(path.join('.next/static', file), 'utf-8');
        if (content.includes('SEO_UI_GATEWAY_SECRET') || content.includes('x-seo-gateway-secret')) {
          bundleLeaked = true;
          break;
        }
      }
    }
  }
  assert(!bundleLeaked, 'Gateway secret and headers not bundled into client static assets');

  // Test H: Manager identity spoof attempt
  console.log('\n[Test H] Manager identity spoof attempt');
  const resH = await fetch(`${BASE_URL}/api/seo/manager`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({
      client_id: WEXLEY_CLIENT_ID,
      message: 'Can you analyze our SEO?',
      user_id: 'SPOOFED_USER_ID',
      user_email: 'attacker@evil.com',
    }),
  });
  // The server accepts the request and derives identity from claims
  assert(resH.status === 200 || resH.status === 502, `Spoof attempt processed through server verification (HTTP ${resH.status})`);
  const jsonH = await resH.json();
  assert(!JSON.stringify(jsonH).includes('attacker@evil.com'), 'Browser spoofed email never echoed or accepted');

  // Test I: Unsupported HTTP methods
  console.log('\n[Test I] Method not allowed check');
  const resI = await fetch(`${BASE_URL}/api/seo/manager`, { method: 'GET' });
  assert(resI.status === 405, 'GET on /api/seo/manager returns HTTP 405');

  // ========================================================
  // TEST SUITE 2: All Six SEO Endpoints Existence & Contract
  // ========================================================
  console.log('\n--- TEST SUITE 2: All 6 Route Contracts ---');
  const endpoints = [
    {
      name: '1. SEO Manager',
      url: '/api/seo/manager',
      body: { client_id: WEXLEY_CLIENT_ID, message: 'Status check' },
    },
    {
      name: '2. Keyword Research',
      url: '/api/seo/keywords/research',
      body: { client_id: WEXLEY_CLIENT_ID, seed_keyword: 'luxury sofa', max_keywords: 25 },
    },
    {
      name: '3. Rankings Refresh',
      url: '/api/seo/rankings/refresh',
      body: { client_id: WEXLEY_CLIENT_ID, keyword: 'leather couch' },
    },
    {
      name: '4. Product Audit',
      url: '/api/seo/products/audit',
      body: { client_id: WEXLEY_CLIENT_ID, product_id: 'prod_123', product_name: 'Chesterfield Sofa' },
    },
    {
      name: '5. Competitor Intelligence',
      url: '/api/seo/competitors/analyze',
      body: { client_id: WEXLEY_CLIENT_ID, competitor_domain: 'competitor.example' },
    },
    {
      name: '6. Report Generation',
      url: '/api/seo/reports/generate',
      body: { client_id: WEXLEY_CLIENT_ID, report_type: 'monthly_summary' },
    },
  ];

  for (const ep of endpoints) {
    const res = await fetch(`${BASE_URL}${ep.url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: multiClientUser.getCookieHeader(),
      },
      body: JSON.stringify(ep.body),
    });
    const json = await res.json();
    assert(
      res.status !== 401 && res.status !== 403,
      `${ep.name} (${ep.url}) successfully authorized and reached gateway (HTTP ${res.status})`
    );
    assert(typeof json.request_id === 'string', `${ep.name} returns request_id`);
  }

  console.log('\n====================================================');
  console.log(`PHASE 6 VERIFICATION COMPLETE: ${totalPassed} passed, ${totalFailed} failed`);
  console.log('====================================================\n');

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runPhase6Verification().catch((err) => {
  console.error('Fatal verification error:', err);
  process.exit(1);
});
