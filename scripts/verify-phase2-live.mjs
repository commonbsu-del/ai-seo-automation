/**
 * Phase 2 Live Verification Suite
 * Executes end-to-end tests against the live Next.js API and Supabase database:
 * 1. Cross-client access test
 * 2. Role escalation test
 * 3. Real login/session/logout test
 * 4. Client selector/client switching test
 * 5. Invitation test
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

const BASE_URL = 'http://localhost:3000';
const SUPABASE_URL = 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzg3OTYsImV4cCI6MjEwNTU1NDc5Nn0.ITgj0HxBldd-XDPc3EKM7bDKe0b7NoAopzL5CEhRNDw';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';
const PUBLISHABLE_KEY = 'sb_publishable_tURRm5BBC5VNq73y2kPlxw_J4CqYj3c';

const WEXLEY_CLIENT_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_CLIENT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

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

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('BACKEND PHASE 2 LIVE VERIFICATION SUITE');
  console.log('====================================================\n');

  // Authenticate test accounts
  console.log('Authenticating live accounts via Supabase Auth...');
  const viewerSession = await getSessionForUser('seo-test@brandsure.in');
  let adminSession = await getSessionForUser('akhil@brandsure.in');
  console.log('  ✓ Authenticated viewer: seo-test@brandsure.in (Wexley only, role: viewer)');
  console.log('  ✓ Authenticated admin:  akhil@brandsure.in (Wexley + Ravencraft, role: agency_admin)\n');

  // ----------------------------------------------------
  // TEST 1: Real Login / Session / Logout
  // ----------------------------------------------------
  console.log('--- TEST 1: Real Login / Session / Logout ---');

  // 1.1 Unauthenticated request returns 401
  const unauthRes = await fetch(`${BASE_URL}/api/auth/me`);
  assert(unauthRes.status === 401, 'Unauthenticated GET /api/auth/me returns 401');

  // 1.2 Authenticated request returns 200 with user profile
  const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: adminSession.getCookieHeader() },
  });
  assert(meRes.status === 200, 'Authenticated GET /api/auth/me returns 200');
  const meJson = await meRes.json();
  assert(meJson.ok === true, 'Response payload has ok: true');
  assert(meJson.data.user.email === 'akhil@brandsure.in', 'User email matches akhil@brandsure.in');
  assert(meJson.data.accessibleClientsCount === 2, 'Admin has access to 2 client workspaces');

  // 1.3 Logout endpoint clears cookies and redirects
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: adminSession.getCookieHeader() },
    redirect: 'manual',
  });
  assert(logoutRes.status === 303, 'POST /api/auth/logout returns 303 Redirect to login');
  const setCookieHeader = logoutRes.headers.get('set-cookie') || '';
  assert(setCookieHeader.includes('brandsure_selected_client_id=;'), 'Logout clears brandsure_selected_client_id cookie');

  // 1.4 Re-login after logout to restore session for remaining tests
  adminSession = await getSessionForUser('akhil@brandsure.in');
  assert(!!adminSession.session.access_token, 'Successfully re-authenticated admin after logout');
  console.log('');

  // ----------------------------------------------------
  // TEST 2: Cross-Client Access Test
  // ----------------------------------------------------
  console.log('--- TEST 2: Cross-Client Access Test ---');
  // seo-test is ONLY a member of Wexley, NOT Ravencraft.

  // 2.1 Attempt to read Ravencraft users via API
  const crossUsersRes = await fetch(`${BASE_URL}/api/clients/${RAVENCRAFT_CLIENT_ID}/users`, {
    headers: { Cookie: viewerSession.getCookieHeader() },
  });
  assert(crossUsersRes.status === 403, 'Viewer accessing unassigned client users returns 403 Forbidden');
  const crossUsersJson = await crossUsersRes.json();
  assert(crossUsersJson.error?.code === 'FORBIDDEN', 'Error code is FORBIDDEN');

  // 2.2 Attempt to select Ravencraft via /api/client/select
  const crossSelectRes = await fetch(`${BASE_URL}/api/client/select`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: viewerSession.getCookieHeader(),
    },
    body: JSON.stringify({ clientId: RAVENCRAFT_CLIENT_ID }),
  });
  assert(crossSelectRes.status === 403, 'Viewer selecting unassigned client returns 403 Forbidden');
  const crossSelectJson = await crossSelectRes.json();
  assert(crossSelectJson.error?.code === 'FORBIDDEN', 'Selector error code is FORBIDDEN');

  // 2.3 Attempt to invite to Ravencraft via API
  const crossInviteRes = await fetch(`${BASE_URL}/api/clients/${RAVENCRAFT_CLIENT_ID}/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: viewerSession.getCookieHeader(),
    },
    body: JSON.stringify({ email: 'intruder@example.com', role: 'viewer' }),
  });
  assert(crossInviteRes.status === 403, 'Viewer inviting to unassigned client returns 403 Forbidden');

  // 2.4 Supabase RLS level cross-client isolation check
  const userClient = createSupabaseClient(SUPABASE_URL, PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${viewerSession.session.access_token}` } },
  });
  const { data: rlsCrossData } = await userClient
    .from('client_members')
    .select('*')
    .eq('client_id', RAVENCRAFT_CLIENT_ID);
  assert((rlsCrossData || []).length === 0, 'Supabase RLS strictly returns 0 rows for unassigned client');
  console.log('');

  // ----------------------------------------------------
  // TEST 3: Role Escalation Test
  // ----------------------------------------------------
  console.log('--- TEST 3: Role Escalation Test ---');
  // seo-test is a 'viewer' on Wexley and must not be able to manage users or escalate roles

  // 3.1 Viewer attempting to invite a user on Wexley
  const viewerInviteRes = await fetch(`${BASE_URL}/api/clients/${WEXLEY_CLIENT_ID}/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: viewerSession.getCookieHeader(),
    },
    body: JSON.stringify({ email: 'newmember@example.com', role: 'viewer' }),
  });
  assert(viewerInviteRes.status === 403, 'Viewer attempting to invite member returns 403 Forbidden');
  const viewerInviteJson = await viewerInviteRes.json();
  assert(viewerInviteJson.error?.code === 'FORBIDDEN', 'Error code is FORBIDDEN');

  // 3.2 Viewer attempting to modify roles on Wexley
  const viewerPatchRes = await fetch(`${BASE_URL}/api/clients/${WEXLEY_CLIENT_ID}/users`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: viewerSession.getCookieHeader(),
    },
    body: JSON.stringify({
      targetUserId: viewerSession.user.id,
      newRole: 'Agency Admin',
    }),
  });
  assert(viewerPatchRes.status === 403, 'Viewer attempting to escalate own role returns 403 Forbidden');

  // 3.3 Viewer attempting to delete a user on Wexley
  const viewerDelRes = await fetch(`${BASE_URL}/api/clients/${WEXLEY_CLIENT_ID}/users`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Cookie: viewerSession.getCookieHeader(),
    },
    body: JSON.stringify({ targetUserId: adminSession.user.id }),
  });
  assert(viewerDelRes.status === 403, 'Viewer attempting to delete user returns 403 Forbidden');

  // 3.4 Direct Supabase RLS membership insert block
  const { error: rlsInsertError } = await userClient
    .from('client_members')
    .insert({
      client_id: WEXLEY_CLIENT_ID,
      user_id: '00000000-0000-0000-0000-000000000000',
      role: 'agency_admin',
    });
  assert(!!rlsInsertError, 'Supabase RLS strictly rejects unauthorized direct membership inserts');
  console.log('');

  // ----------------------------------------------------
  // TEST 4: Client Selector / Client Switching
  // ----------------------------------------------------
  console.log('--- TEST 4: Client Selector / Client Switching ---');
  // Admin switches between Wexley and Ravencraft

  // 4.1 Switch to Ravencraft
  const switchRavenRes = await fetch(`${BASE_URL}/api/client/select`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminSession.getCookieHeader(),
    },
    body: JSON.stringify({ clientId: RAVENCRAFT_CLIENT_ID }),
  });
  assert(switchRavenRes.status === 200, 'Admin switching to Ravencraft returns 200 OK');
  const switchRavenJson = await switchRavenRes.json();
  assert(switchRavenJson.data.selectedClientId === RAVENCRAFT_CLIENT_ID, 'Selected client is Ravencraft');

  // 4.2 Verify active client resolution with selected cookie
  const ravenMeRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: {
      Cookie: adminSession.getCookieHeader({
        brandsure_selected_client_id: RAVENCRAFT_CLIENT_ID,
      }),
    },
  });
  const ravenMeJson = await ravenMeRes.json();
  assert(ravenMeJson.data.currentClient.id === RAVENCRAFT_CLIENT_ID, 'Current client in session is Ravencraft');
  assert(ravenMeJson.data.currentClient.name === 'Ravencraft', 'Current client name is Ravencraft');

  // 4.3 Switch back to Wexley
  const switchWexleyRes = await fetch(`${BASE_URL}/api/client/select`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminSession.getCookieHeader(),
    },
    body: JSON.stringify({ clientId: WEXLEY_CLIENT_ID }),
  });
  assert(switchWexleyRes.status === 200, 'Admin switching back to Wexley returns 200 OK');

  const wexleyMeRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: {
      Cookie: adminSession.getCookieHeader({
        brandsure_selected_client_id: WEXLEY_CLIENT_ID,
      }),
    },
  });
  const wexleyMeJson = await wexleyMeRes.json();
  assert(wexleyMeJson.data.currentClient.id === WEXLEY_CLIENT_ID, 'Current client in session returned to Wexley');
  console.log('');

  // ----------------------------------------------------
  // TEST 5: Invitation Test
  // ----------------------------------------------------
  console.log('--- TEST 5: Invitation Test ---');
  const testInviteEmail = `test-invite-${Date.now()}@brandsure.in`;

  // 5.1 Clean any old lingering test invites
  await adminSupabase.from('client_invitations').delete().eq('email', testInviteEmail);

  // 5.2 Admin invites new user on Wexley
  const createInviteRes = await fetch(`${BASE_URL}/api/clients/${WEXLEY_CLIENT_ID}/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminSession.getCookieHeader(),
    },
    body: JSON.stringify({ email: testInviteEmail, role: 'Viewer' }),
  });
  assert(createInviteRes.status === 201, 'Admin creating invitation returns 201 Created');
  const createInviteJson = await createInviteRes.json();
  assert(createInviteJson.data.invitation.email === testInviteEmail, 'Invitation email matches test address');
  assert(createInviteJson.data.invitation.status === 'pending', 'Invitation status is pending');

  // 5.3 Verify user list reflects pending invitation
  const listUsersRes = await fetch(`${BASE_URL}/api/clients/${WEXLEY_CLIENT_ID}/users`, {
    headers: { Cookie: adminSession.getCookieHeader() },
  });
  assert(listUsersRes.status === 200, 'GET client users returns 200 OK');
  const listUsersJson = await listUsersRes.json();
  const invitedUser = listUsersJson.data.users.find((u) => u.email === testInviteEmail);
  assert(!!invitedUser, 'Invited user appears in client users list');
  assert(invitedUser.status === 'Pending Invitation', 'Invited user status is "Pending Invitation"');

  // 5.4 Duplicate invitation returns 409 Conflict
  const duplicateInviteRes = await fetch(`${BASE_URL}/api/clients/${WEXLEY_CLIENT_ID}/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminSession.getCookieHeader(),
    },
    body: JSON.stringify({ email: testInviteEmail, role: 'Viewer' }),
  });
  assert(duplicateInviteRes.status === 409, 'Duplicate pending invitation returns 409 Conflict');

  // 5.5 Clean up invitation record
  await adminSupabase.from('client_invitations').delete().eq('email', testInviteEmail);
  console.log('  ✓ Cleaned up test invitation record.');
  console.log('');

  // ----------------------------------------------------
  // Summary
  // ----------------------------------------------------
  console.log('====================================================');
  console.log(`ALL TESTS PASSED: ${passedTests}/${totalTests} assertions verified.`);
  console.log('====================================================');
}

runTests().catch((err) => {
  console.error('\nVerification suite encountered an error:', err);
  process.exit(1);
});
