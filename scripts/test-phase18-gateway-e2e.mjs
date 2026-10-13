/**
 * Phase 18 Final Verification: Authenticated Next.js → n8n Gateway Contract
 *
 * Verifies the complete security chain:
 * Authenticated User -> Next.js API -> Supabase Session Verification ->
 * Client Membership Verification -> Role-Based Authorization ->
 * Server-Side Gateway -> n8n Header Auth -> SEO-UI Gateway ->
 * Specialist Workflow -> Supabase Client-Scoped Data.
 */

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";

// 1. Load .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
      const idx = trimmed.indexOf("=");
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const BASE_URL = "http://localhost:3000";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const WEXLEY_CLIENT_ID = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";
const RAVENCRAFT_CLIENT_ID = "d0617076-ad17-4469-afdb-fd6534713380";

const ADMIN_EMAIL = "akhil@brandsure.in";
const WEXLEY_VIEWER_EMAIL = "seo-test@brandsure.in";
const RAVENCRAFT_VIEWER_EMAIL = "seo-ravencraft@brandsure.in";
const NOMEMBER_EMAIL = "seo-nomember@brandsure.in";

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);

const results = [];

function recordTest(id, name, passed, details = "", executionInfo = {}) {
  results.push({ id, name, passed, details, ...executionInfo });
  const statusMark = passed ? "[✓ PASS]" : "[✗ FAIL]";
  console.log(`${statusMark} Test ${id}: ${name} — ${details}`);
  if (executionInfo.n8nExecutionId) {
    console.log(`         n8n Execution ID: ${executionInfo.n8nExecutionId} (${executionInfo.workflowId || "SEO-UI Gateway"})`);
  }
}

/**
 * Safely fetches recent execution IDs from n8n docker sqlite
 */
function getRecentN8nExecutions(limit = 5) {
  try {
    const cmd = `docker exec n8n node -e "const sqlite3 = require('/usr/local/lib/node_modules/n8n/node_modules/sqlite3'); const db = new sqlite3.Database('/home/node/.n8n/database.sqlite'); db.all('SELECT id, workflowId, status, startedAt, stoppedAt FROM execution_entity ORDER BY id DESC LIMIT ${limit}', (err, rows) => { if (err) { process.exit(1); } console.log(JSON.stringify(rows)); });"`;
    const stdout = execSync(cmd, { encoding: "utf8", timeout: 5000 });
    return JSON.parse(stdout.trim());
  } catch (err) {
    return [];
  }
}

/**
 * Authenticates user and returns fresh session cookies
 */
async function getSessionForUser(email) {
  const { data: linkData, error: linkErr } =
    await adminSupabase.auth.admin.generateLink({
      type: "magiclink",
      email,
    });
  if (linkErr) throw linkErr;

  const userAnonClient = createSupabaseClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authErr } =
    await userAnonClient.auth.verifyOtp({
      email,
      token: linkData.properties.email_otp,
      type: "email",
    });
  if (authErr) throw authErr;

  const cookiesMap = {};
  const server = createServerClient(SUPABASE_URL, PUBLISHABLE_KEY, {
    cookies: {
      getAll: () =>
        Object.entries(cookiesMap).map(([name, value]) => ({ name, value })),
      setAll: (list) =>
        list.forEach((c) => {
          cookiesMap[c.name] = c.value;
        }),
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
        .join("; ");
    },
  };
}

async function run() {
  console.log("\n================================================================");
  console.log("  PHASE 18 FINAL VERIFICATION: Next.js ↔ n8n GATEWAY CONTRACT");
  console.log("================================================================\n");

  console.log("1. Authenticating test identities...");
  const adminAuth = await getSessionForUser(ADMIN_EMAIL);
  const wexleyViewerAuth = await getSessionForUser(WEXLEY_VIEWER_EMAIL);
  const ravenViewerAuth = await getSessionForUser(RAVENCRAFT_VIEWER_EMAIL);
  const noMemberAuth = await getSessionForUser(NOMEMBER_EMAIL);
  console.log("   All 4 test identities authenticated successfully.\n");

  // -----------------------------------------------------------------
  // TEST A.1: Authorized Agency Admin -> Wexley (Safe Read Action)
  // -----------------------------------------------------------------
  console.log("--- Executing Live Gateway Contract Tests ---");

  const execsBeforeA1 = getRecentN8nExecutions(1);
  const maxIdBeforeA1 = execsBeforeA1[0]?.id || 0;

  let a1Response, a1Json;
  const a1Timestamp = new Date().toISOString();
  try {
    a1Response = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    a1Json = await a1Response.json();
  } catch (err) {
    a1Json = { error: err.message };
  }

  const execsAfterA1 = getRecentN8nExecutions(5);
  const newExecsA1 = execsAfterA1.filter((e) => e.id > maxIdBeforeA1);
  const gatewayExecA1 = newExecsA1.find((e) => e.workflowId === "YxGvUZXEPEBR6UxU") || newExecsA1[0];

  const passedA1 =
    a1Response?.status === 200 &&
    a1Json?.ok === true &&
    a1Json?.client_id === WEXLEY_CLIENT_ID &&
    Boolean(gatewayExecA1?.id);

  recordTest(
    "A.1",
    "Authorized Admin -> Wexley Reports Gateway Execution",
    passedA1,
    `Status: ${a1Response?.status}, Request ID: ${a1Json?.request_id}, Timestamp: ${a1Timestamp}`,
    {
      n8nExecutionId: gatewayExecA1?.id,
      workflowId: gatewayExecA1?.workflowId,
      status: gatewayExecA1?.status,
    }
  );

  // -----------------------------------------------------------------
  // TEST A.2: Authorized Agency Admin -> Ravencraft (Safe Read Action)
  // -----------------------------------------------------------------
  const execsBeforeA2 = getRecentN8nExecutions(1);
  const maxIdBeforeA2 = execsBeforeA2[0]?.id || 0;

  let a2Response, a2Json;
  const a2Timestamp = new Date().toISOString();
  try {
    a2Response = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: RAVENCRAFT_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    a2Json = await a2Response.json();
  } catch (err) {
    a2Json = { error: err.message };
  }

  const execsAfterA2 = getRecentN8nExecutions(5);
  const newExecsA2 = execsAfterA2.filter((e) => e.id > maxIdBeforeA2);
  const gatewayExecA2 = newExecsA2.find((e) => e.workflowId === "YxGvUZXEPEBR6UxU") || newExecsA2[0];

  const passedA2 =
    a2Response?.status === 200 &&
    a2Json?.ok === true &&
    a2Json?.client_id === RAVENCRAFT_CLIENT_ID &&
    Boolean(gatewayExecA2?.id);

  recordTest(
    "A.2",
    "Authorized Admin -> Ravencraft Reports Gateway Execution",
    passedA2,
    `Status: ${a2Response?.status}, Request ID: ${a2Json?.request_id}, Timestamp: ${a2Timestamp}`,
    {
      n8nExecutionId: gatewayExecA2?.id,
      workflowId: gatewayExecA2?.workflowId,
      status: gatewayExecA2?.status,
    }
  );

  // -----------------------------------------------------------------
  // TEST B: Wexley Viewer Requesting Ravencraft -> 403 Forbidden
  // -----------------------------------------------------------------
  const execsBeforeB = getRecentN8nExecutions(1);
  const maxIdBeforeB = execsBeforeB[0]?.id || 0;

  let bResponse, bJson;
  try {
    bResponse = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyViewerAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: RAVENCRAFT_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    bJson = await bResponse.json().catch(() => ({}));
  } catch (err) {
    bJson = { error: err.message };
  }

  const execsAfterB = getRecentN8nExecutions(1);
  const n8nRanB = (execsAfterB[0]?.id || 0) > maxIdBeforeB;

  const passedB = bResponse?.status === 403 && !n8nRanB;
  recordTest(
    "B",
    "Wexley Viewer Requesting Ravencraft BLOCKED before n8n (403)",
    passedB,
    `Status: ${bResponse?.status}, Error: ${bJson?.error?.code}, n8n Executed: ${n8nRanB ? "YES (LEAK!)" : "NONE (Blocked)"}`,
    { n8nExecutionId: n8nRanB ? execsAfterB[0]?.id : "none" }
  );

  // -----------------------------------------------------------------
  // TEST C: Ravencraft Viewer Requesting Wexley -> 403 Forbidden
  // -----------------------------------------------------------------
  const execsBeforeC = getRecentN8nExecutions(1);
  const maxIdBeforeC = execsBeforeC[0]?.id || 0;

  let cResponse, cJson;
  try {
    cResponse = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ravenViewerAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    cJson = await cResponse.json().catch(() => ({}));
  } catch (err) {
    cJson = { error: err.message };
  }

  const execsAfterC = getRecentN8nExecutions(1);
  const n8nRanC = (execsAfterC[0]?.id || 0) > maxIdBeforeC;

  const passedC = cResponse?.status === 403 && !n8nRanC;
  recordTest(
    "C",
    "Ravencraft Viewer Requesting Wexley BLOCKED before n8n (403)",
    passedC,
    `Status: ${cResponse?.status}, Error: ${cJson?.error?.code}, n8n Executed: ${n8nRanC ? "YES (LEAK!)" : "NONE (Blocked)"}`,
    { n8nExecutionId: n8nRanC ? execsAfterC[0]?.id : "none" }
  );

  // -----------------------------------------------------------------
  // TEST D: Viewer Role Restricted Action -> 403 Forbidden
  // -----------------------------------------------------------------
  const execsBeforeD = getRecentN8nExecutions(1);
  const maxIdBeforeD = execsBeforeD[0]?.id || 0;

  let dResponse, dJson;
  try {
    dResponse = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyViewerAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    dJson = await dResponse.json().catch(() => ({}));
  } catch (err) {
    dJson = { error: err.message };
  }

  const execsAfterD = getRecentN8nExecutions(1);
  const n8nRanD = (execsAfterD[0]?.id || 0) > maxIdBeforeD;

  const passedD = dResponse?.status === 403 && !n8nRanD;
  recordTest(
    "D",
    "Viewer Role Triggering Workflow Action BLOCKED before n8n (403)",
    passedD,
    `Status: ${dResponse?.status}, Error: ${dJson?.error?.code}, n8n Executed: ${n8nRanD ? "YES (LEAK!)" : "NONE (Blocked)"}`,
    { n8nExecutionId: n8nRanD ? execsAfterD[0]?.id : "none" }
  );

  // -----------------------------------------------------------------
  // TEST E: Invalid / Malformed Client ID -> 400 Bad Request
  // -----------------------------------------------------------------
  const execsBeforeE = getRecentN8nExecutions(1);
  const maxIdBeforeE = execsBeforeE[0]?.id || 0;

  let eResponse, eJson;
  try {
    eResponse = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: "invalid-client-uuid-12345",
        report_action: "list_reports",
      }),
    });
    eJson = await eResponse.json().catch(() => ({}));
  } catch (err) {
    eJson = { error: err.message };
  }

  const execsAfterE = getRecentN8nExecutions(1);
  const n8nRanE = (execsAfterE[0]?.id || 0) > maxIdBeforeE;

  const passedE = eResponse?.status === 400 && !n8nRanE;
  recordTest(
    "E",
    "Malformed Client ID Rejected as 400 Bad Request",
    passedE,
    `Status: ${eResponse?.status}, Error: ${eJson?.error?.code}, n8n Executed: ${n8nRanE ? "YES (LEAK!)" : "NONE (Blocked)"}`,
    { n8nExecutionId: n8nRanE ? execsAfterE[0]?.id : "none" }
  );

  // -----------------------------------------------------------------
  // TEST F: Missing / Unauthenticated Session -> 401 Unauthorized
  // -----------------------------------------------------------------
  const execsBeforeF = getRecentN8nExecutions(1);
  const maxIdBeforeF = execsBeforeF[0]?.id || 0;

  let fResponse, fJson;
  try {
    fResponse = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    fJson = await fResponse.json().catch(() => ({}));
  } catch (err) {
    fJson = { error: err.message };
  }

  const execsAfterF = getRecentN8nExecutions(1);
  const n8nRanF = (execsAfterF[0]?.id || 0) > maxIdBeforeF;

  const passedF = fResponse?.status === 401 && !n8nRanF;
  recordTest(
    "F",
    "Unauthenticated Request Rejected as 401 Unauthorized",
    passedF,
    `Status: ${fResponse?.status}, Error: ${fJson?.error?.code}, n8n Executed: ${n8nRanF ? "YES (LEAK!)" : "NONE (Blocked)"}`,
    { n8nExecutionId: n8nRanF ? execsAfterF[0]?.id : "none" }
  );

  // -----------------------------------------------------------------
  // TEST G: No-Membership User -> 403 Forbidden
  // -----------------------------------------------------------------
  const execsBeforeG = getRecentN8nExecutions(1);
  const maxIdBeforeG = execsBeforeG[0]?.id || 0;

  let gResponse, gJson;
  try {
    gResponse = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: noMemberAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        report_action: "list_reports",
      }),
    });
    gJson = await gResponse.json().catch(() => ({}));
  } catch (err) {
    gJson = { error: err.message };
  }

  const execsAfterG = getRecentN8nExecutions(1);
  const n8nRanG = (execsAfterG[0]?.id || 0) > maxIdBeforeG;

  const passedG = gResponse?.status === 403 && !n8nRanG;
  recordTest(
    "G",
    "No-Membership User Blocked as 403 Forbidden",
    passedG,
    `Status: ${gResponse?.status}, Error: ${gJson?.error?.code}, n8n Executed: ${n8nRanG ? "YES (LEAK!)" : "NONE (Blocked)"}`,
    { n8nExecutionId: n8nRanG ? execsAfterG[0]?.id : "none" }
  );

  // -----------------------------------------------------------------
  // TEST H: Direct Request to n8n Webhook without Gateway Secret
  // -----------------------------------------------------------------
  let hStatus, hBody;
  await new Promise((resolve) => {
    const postData = JSON.stringify({
      action: "generate_report",
      client_id: WEXLEY_CLIENT_ID,
      request_id: "test_unauth_gateway",
      payload: {},
    });

    const req = http.request(
      {
        hostname: "localhost",
        port: 5678,
        path: "/webhook/seo-ui-gateway",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData),
        },
      },
      (res) => {
        hStatus = res.statusCode;
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          hBody = data;
          resolve();
        });
      }
    );
    req.on("error", () => resolve());
    req.write(postData);
    req.end();
  });

  const passedH = hStatus === 403 && hBody.includes("Authorization data is wrong!");
  recordTest(
    "H",
    "Direct Gateway Webhook without Service Secret DENIED (403)",
    passedH,
    `Status: ${hStatus}, Body: ${hBody?.trim()}`
  );

  // -----------------------------------------------------------------
  // TEST I: Nested Payload client_id Tampering Attempt
  // -----------------------------------------------------------------
  // Restricted user provides legitimate clientId at top level, but attempts
  // to inject an unauthorized client ID inside payload or searchParams.
  let iResponse, iJson;
  try {
    iResponse = await fetch(`${BASE_URL}/api/seo/reports/generate?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyViewerAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        client_id: RAVENCRAFT_CLIENT_ID,
        report_action: "list_reports",
        payload: {
          client_id: RAVENCRAFT_CLIENT_ID,
        },
      }),
    });
    iJson = await iResponse.json().catch(() => ({}));
  } catch (err) {
    iJson = { error: err.message };
  }

  const passedI = iResponse?.status === 403;
  recordTest(
    "I",
    "Conflicting / Nested client_id Tampering DENIED (403)",
    passedI,
    `Status: ${iResponse?.status}, Code: ${iJson?.error?.code}`
  );

  // -----------------------------------------------------------------
  // SUMMARY
  // -----------------------------------------------------------------
  console.log("\n================================================================");
  console.log("  PHASE 18 GATEWAY VERIFICATION SUMMARY");
  console.log("================================================================");

  const total = results.length;
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = total - passedCount;

  console.log(`Total Gateway Tests : ${total}`);
  console.log(`Passed              : ${passedCount}`);
  console.log(`Failed              : ${failedCount}`);
  console.log(`Score               : ${((passedCount / total) * 100).toFixed(1)}%\n`);

  if (failedCount > 0) {
    console.error("GATEWAY VERIFICATION COMPLETED WITH FAILURES.");
    process.exit(1);
  } else {
    console.log("ALL AUTHENTICATED GATEWAY CONTRACT TESTS PASSED PERFECTLY!");
    process.exit(0);
  }
}

run().catch((err) => {
  console.error("FATAL ERROR running gateway verification suite:", err);
  process.exit(1);
});
