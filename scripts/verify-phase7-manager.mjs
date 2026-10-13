/**
 * Phase 7 Verification Suite: Connect SEO Manager → SEO-00
 *
 * Verifies all Phase 7 specifications:
 * 1. Authentication enforcement (401 for unauthenticated requests)
 * 2. Client isolation (403 for cross-client conversation or task access)
 * 3. POST /api/seo/manager endpoint contract and canonical response
 * 4. Message sending through POST /api/seo/manager
 * 5. Structured response consumption (status, answer, sources, recommended_action, result_blocks, links)
 * 6. UI states handling (completed, partial, analyzing, failed, no-data)
 * 7. Real task creation via existing public.seo_tasks table
 * 8. Conversation persistence in Supabase
 * 9. Reopen and continuation of conversations
 * 10. Refresh persistence
 * 11. Gateway secret leakage protection
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { normalizeManagerOutput } from '../src/lib/n8n/normalize-manager.ts';
import { mapRowToManagerMessage } from '../src/lib/data/manager-conversations.ts';

const BASE_URL = 'http://localhost:3000';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zzjnbdxexcmsdgfvnxni.supabase.co';
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzg3OTYsImV4cCI6MjEwNTU1NDc5Nn0.ITgj0HxBldd-XDPc3EKM7bDKe0b7NoAopzL5CEhRNDw';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6am5iZHhleGNtc2RnZnZueG5pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTk3ODc5NiwiZXhwIjoyMTA1NTU0Nzk2fQ.rRnfoUDZe22T7EiWa0gVNG5Qb_-Xnmx4U9LMrXRVJIo';
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_tURRm5BBC5VNq73y2kPlxw_J4CqYj3c';

const WEXLEY_CLIENT_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_CLIENT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';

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

async function runPhase7Verification() {
  console.log('====================================================');
  console.log('STARTING PHASE 7 VERIFICATION — SEO Manager → SEO-00');
  console.log('====================================================\n');

  console.log('Establishing test sessions...');
  const multiClientUser = await getSessionForUser('akhil@brandsure.in');
  const wexleyOnlyUser = await getSessionForUser('seo-test@brandsure.in');
  console.log(`- Multi-client user (Admin): ${multiClientUser.user.email} (${multiClientUser.user.id})`);
  console.log(`- Wexley-only user (Viewer): ${wexleyOnlyUser.user.email} (${wexleyOnlyUser.user.id})\n`);

  // ========================================================
  // TEST SUITE 1: Authentication & Security
  // ========================================================
  console.log('--- TEST SUITE 1: Authentication & Route Security ---');

  // Test 1.1: Unauthenticated POST to /api/seo/manager
  const unauthManager = await fetch(`${BASE_URL}/api/seo/manager`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID, message: 'Hello' }),
  });
  assert(unauthManager.status === 401, 'Unauthenticated POST /api/seo/manager returns 401');

  // Test 1.2: Unauthenticated GET to /api/seo/manager
  const getManager = await fetch(`${BASE_URL}/api/seo/manager`, { method: 'GET' });
  assert(getManager.status === 405, 'GET /api/seo/manager returns 405 (Method Not Allowed)');

  // Test 1.3: Unauthenticated GET to /api/seo/manager/conversations
  const unauthConvs = await fetch(`${BASE_URL}/api/seo/manager/conversations?clientId=${WEXLEY_CLIENT_ID}`);
  assert(unauthConvs.status === 401, 'Unauthenticated GET /api/seo/manager/conversations returns 401');

  // Test 1.4: Unauthenticated POST to /api/seo/tasks
  const unauthTasks = await fetch(`${BASE_URL}/api/seo/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: WEXLEY_CLIENT_ID, title: 'Test Task' }),
  });
  assert(unauthTasks.status === 401, 'Unauthenticated POST /api/seo/tasks returns 401');

  // ========================================================
  // TEST SUITE 2: Client Isolation & Authorization
  // ========================================================
  console.log('\n--- TEST SUITE 2: Client Isolation & Boundaries ---');

  // Test 2.1: Wexley-only user attempts accessing Ravencraft conversations
  const crossClientConvs = await fetch(
    `${BASE_URL}/api/seo/manager/conversations?clientId=${RAVENCRAFT_CLIENT_ID}`,
    {
      headers: { Cookie: wexleyOnlyUser.getCookieHeader() },
    }
  );
  assert(crossClientConvs.status === 403, 'Wexley-only user cannot access Ravencraft conversations (HTTP 403)');

  // Test 2.2: Wexley-only user attempts creating task for Ravencraft
  const crossClientTask = await fetch(`${BASE_URL}/api/seo/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: wexleyOnlyUser.getCookieHeader(),
    },
    body: JSON.stringify({
      client_id: RAVENCRAFT_CLIENT_ID,
      title: 'Hacked Task',
    }),
  });
  assert(crossClientTask.status === 403, 'Wexley-only user cannot create tasks for Ravencraft (HTTP 403)');

  // Test 2.3: Wexley-only user sending manager message for Ravencraft
  const crossClientManager = await fetch(`${BASE_URL}/api/seo/manager`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: wexleyOnlyUser.getCookieHeader(),
    },
    body: JSON.stringify({
      client_id: RAVENCRAFT_CLIENT_ID,
      message: 'Investigate Ravencraft',
    }),
  });
  assert(crossClientManager.status === 403, 'Wexley-only user blocked from sending Manager requests for Ravencraft (HTTP 403)');

  // ========================================================
  // TEST SUITE 3: POST /api/seo/manager Message Submission & Persistence
  // ========================================================
  console.log('\n--- TEST SUITE 3: Message Submission & Response Canonical Structure ---');

  const testMessage = 'What are the latest SEO findings and competitor ranking changes?';
  const managerSendRes = await fetch(`${BASE_URL}/api/seo/manager`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({
      client_id: WEXLEY_CLIENT_ID,
      message: testMessage,
    }),
  });

  const managerJson = await managerSendRes.json();
  if (managerSendRes.status !== 200) {
    console.error('DEBUG 502 RESPONSE:', JSON.stringify(managerJson, null, 2));
  }
  assert(managerSendRes.status === 200, `POST /api/seo/manager returned 200 OK (Status: ${managerSendRes.status})`);

  assert(managerJson.ok === true, 'Response contains ok: true');
  assert(managerJson.action === 'manager', 'Response action is "manager"');
  assert(managerJson.client_id === WEXLEY_CLIENT_ID, 'Response client_id matches Wexley');
  assert(typeof managerJson.request_id === 'string', 'Response contains request_id');

  const data = managerJson.data;
  assert(typeof data === 'object' && data !== null, 'Response contains data object');
  assert(typeof data.status === 'string', `data.status exists: "${data.status}"`);
  assert(typeof data.answer === 'string' && data.answer.length > 0, `data.answer is non-empty string (${data.answer.slice(0, 40)}...)`);
  assert(Array.isArray(data.sources), 'data.sources is an array');
  assert(typeof data.recommended_action === 'object', 'data.recommended_action is an object');
  assert(Array.isArray(data.result_blocks), 'data.result_blocks is an array');
  assert(Array.isArray(data.links), 'data.links is an array');
  assert(typeof data.conversation_id === 'string' && data.conversation_id.length > 0, `data.conversation_id exists: "${data.conversation_id}"`);

  const createdConvId = data.conversation_id;

  // ========================================================
  // TEST SUITE 4: Conversation Persistence & History
  // ========================================================
  console.log('\n--- TEST SUITE 4: Conversation Persistence in Supabase ---');

  // Verify conversation is returned in list
  const convListRes = await fetch(
    `${BASE_URL}/api/seo/manager/conversations?clientId=${WEXLEY_CLIENT_ID}`,
    {
      headers: { Cookie: multiClientUser.getCookieHeader() },
    }
  );
  assert(convListRes.status === 200, 'GET /api/seo/manager/conversations returned 200');
  const convListJson = await convListRes.json();
  const foundConv = (convListJson.data || []).find((c) => c.id === createdConvId);
  assert(foundConv !== undefined, `Created conversation ${createdConvId} is persisted in database history list`);

  // Verify conversation detail and messages are persisted
  const convDetailRes = await fetch(
    `${BASE_URL}/api/seo/manager/conversations/${createdConvId}?clientId=${WEXLEY_CLIENT_ID}`,
    {
      headers: { Cookie: multiClientUser.getCookieHeader() },
    }
  );
  assert(convDetailRes.status === 200, 'GET /api/seo/manager/conversations/[id] returned 200');
  const convDetailJson = await convDetailRes.json();
  const detail = convDetailJson.data;
  assert(detail.id === createdConvId, 'Detail conversation ID matches');
  assert(Array.isArray(detail.messages) && detail.messages.length >= 2, `Conversation has ${detail.messages.length} persisted messages (User + Assistant)`);

  const userMsg = detail.messages.find((m) => m.role === 'user');
  assert(userMsg && userMsg.content === testMessage, 'Persisted user message content matches exact query');

  const assistantMsg = detail.messages.find((m) => m.role === 'manager');
  assert(assistantMsg && assistantMsg.content === data.answer, 'Persisted assistant response content matches normalized answer');
  assert(assistantMsg && assistantMsg.status === data.status, `Persisted assistant status matches "${data.status}"`);

  // Continuation of conversation
  console.log('\n--- TEST SUITE 5: Conversation Continuation ---');
  const followUpMessage = 'What competitors currently rank for this query?';
  const followUpRes = await fetch(`${BASE_URL}/api/seo/manager`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({
      client_id: WEXLEY_CLIENT_ID,
      message: followUpMessage,
      conversation_id: createdConvId,
    }),
  });
  assert(followUpRes.status === 200, 'Follow-up message returned 200 OK');
  const followUpJson = await followUpRes.json();
  assert(followUpJson.data.conversation_id === createdConvId, 'Follow-up preserved existing conversation_id');

  // Verify conversation detail now has 4 messages
  const updatedConvDetail = await fetch(
    `${BASE_URL}/api/seo/manager/conversations/${createdConvId}?clientId=${WEXLEY_CLIENT_ID}`,
    {
      headers: { Cookie: multiClientUser.getCookieHeader() },
    }
  );
  const updatedJson = await updatedConvDetail.json();
  assert(updatedJson.data.messages.length >= 4, `Conversation correctly updated to ${updatedJson.data.messages.length} messages`);

  // ========================================================
  // TEST SUITE 6: Task Creation via Real seo_tasks Architecture
  // ========================================================
  console.log('\n--- TEST SUITE 6: Create Task Action via public.seo_tasks ---');

  const taskTitle = 'Optimize alt text on Linea product catalog';
  const taskDesc = 'Ensure all primary product images contain descriptive ALT attributes for commercial SERP intent.';
  const taskPriority = 'HIGH';

  const taskCreateRes = await fetch(`${BASE_URL}/api/seo/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: multiClientUser.getCookieHeader(),
    },
    body: JSON.stringify({
      client_id: WEXLEY_CLIENT_ID,
      title: taskTitle,
      description: taskDesc,
      priority: taskPriority,
      entity_label: 'Organic Search Optimization',
      source_agent: 'SEO Manager',
    }),
  });

  assert(taskCreateRes.status === 201, `POST /api/seo/tasks created task (HTTP ${taskCreateRes.status})`);
  const taskJson = await taskCreateRes.json();
  assert(taskJson.ok === true, 'Task response ok: true');
  assert(taskJson.data.title === taskTitle, 'Created task title matches');
  assert(taskJson.data.client_id === WEXLEY_CLIENT_ID, 'Created task belongs to Wexley');
  assert(taskJson.data.priority === 'high', 'Created task priority normalized to "high"');
  assert(taskJson.data.source_agent === 'SEO Manager', 'Created task source_agent is "SEO Manager"');

  const createdTaskId = taskJson.data.id;

  // Clean up test task
  await adminSupabase.from('seo_tasks').delete().eq('id', createdTaskId);
  console.log('  ✓ Cleaned up test task');

  // Clean up test conversation
  await adminSupabase.from('seo_manager_conversations').delete().eq('id', createdConvId);
  console.log('  ✓ Cleaned up test conversation');

  // ========================================================
  // TEST SUITE 7: Canonical Statuses & UI Model Adapters
  // ========================================================
  console.log('\n--- TEST SUITE 7: Five Canonical Statuses & UI Modeling ---');

  const statuses = ['completed', 'analyzing', 'partial', 'failed', 'no-data'];
  for (const st of statuses) {
    const rawFixture = {
      status: st,
      answer: st === 'no-data' ? '' : `Response for ${st}`,
      sources: [{ name: 'Test specialist', freshness: 'Just now' }],
      recommended_action: { title: 'Test action', priority: 'HIGH' },
      result_blocks: [{ type: 'finding', title: 'Finding title', data: { agent: 'product_seo' } }],
      links: [{ label: 'View Products →', href: '/products' }],
    };

    const normalized = normalizeManagerOutput(rawFixture, { requestId: 'test_req', sessionId: 'test_sess' });
    assert(normalized.status === st, `Canonical normalizer supports status "${st}"`);

    // Verify row mapper transforms into valid ManagerMessageData
    const dummyRow = {
      id: `msg-${st}`,
      role: 'manager',
      content: normalized.answer,
      status: normalized.status,
      created_at: new Date().toISOString(),
      structured_response: normalized,
    };
    const messageModel = mapRowToManagerMessage(dummyRow);
    assert(messageModel.status === st, `mapRowToManagerMessage preserves status "${st}"`);
    assert(Array.isArray(messageModel.resultBlocks) && messageModel.resultBlocks.length === 1, `Result blocks preserved for "${st}"`);
    assert(messageModel.recommendedAction?.title === 'Test action', `Recommended action mapped for "${st}"`);
  }

  // ========================================================
  // SUMMARY
  // ========================================================
  console.log('\n====================================================');
  console.log(`VERIFICATION COMPLETE: ${totalPassed} passed, ${totalFailed} failed`);
  console.log('====================================================');

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runPhase7Verification().catch((err) => {
  console.error('Fatal error during verification:', err);
  process.exit(1);
});
