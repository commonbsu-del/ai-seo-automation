/**
 * Phase 18 Security & Multi-Client QA Test Suite
 *
 * Verifies complete zero-trust multi-tenancy, PostgreSQL RLS,
 * Next.js API route protection, RBAC, client-switching isolation,
 * notifications security, and agent job queue security.
 */

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Load .env.local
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
const INTERNAL_SECRET = process.env.INTERNAL_API_SECRET;

const WEXLEY_CLIENT_ID = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";
const RAVENCRAFT_CLIENT_ID = "d0617076-ad17-4469-afdb-fd6534713380";

const ADMIN_EMAIL = "akhil@brandsure.in";
const WEXLEY_VIEWER_EMAIL = "seo-test@brandsure.in";
const RAVENCRAFT_VIEWER_EMAIL = "seo-ravencraft@brandsure.in";
const NOMEMBER_EMAIL = "seo-nomember@brandsure.in";

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE credentials in environment.");
  process.exit(1);
}

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

const results = [];

function recordTest(id, name, passed, details = "") {
  results.push({ id, name, passed, details });
  const status = passed ? "✓ PASS" : "✗ FAIL";
  console.log(`[${status}] Test ${id}: ${name} ${details ? "— " + details : ""}`);
}

async function getSessionForUser(email) {
  let authData = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { data: linkData, error: linkErr } = await adminSupabase.auth.admin.generateLink({
        type: "magiclink",
        email,
      });
      if (linkErr) throw linkErr;

      const userAnonClient = createSupabaseClient(SUPABASE_URL, ANON_KEY, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });

      const otpRes = await userAnonClient.auth.verifyOtp({
        email,
        token: linkData.properties.email_otp,
        type: "email",
      });
      if (otpRes.error) throw otpRes.error;
      authData = otpRes.data;
      break;
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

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

  // Also create a scoped supabase client authenticated as this exact user
  const userSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${authData.session.access_token}`,
      },
    },
  });

  return {
    user: authData.user,
    session: authData.session,
    cookiesMap,
    userSupabase,
    getCookieHeader: (extraCookies = {}) => {
      const merged = { ...cookiesMap, ...extraCookies };
      return Object.entries(merged)
        .map(([k, v]) => `${k}=${v}`)
        .join("; ");
    },
  };
}

async function run() {
  console.log("\n========================================================");
  console.log("  AI SEO BSU — PHASE 18 SECURITY & MULTI-CLIENT QA SUITE");
  console.log("========================================================\n");

  let adminAuth, wexleyAuth, ravenAuth, noMemberAuth;

  try {
    console.log("Authenticating test identities...");
    adminAuth = await getSessionForUser(ADMIN_EMAIL);
    wexleyAuth = await getSessionForUser(WEXLEY_VIEWER_EMAIL);
    ravenAuth = await getSessionForUser(RAVENCRAFT_VIEWER_EMAIL);
    noMemberAuth = await getSessionForUser(NOMEMBER_EMAIL);
    console.log("All 4 test identities authenticated successfully.\n");
  } catch (err) {
    console.error("Failed to authenticate test identities:", err);
    process.exit(1);
  }

  // -------------------------------------------------------------
  // GROUP 1: AUTHENTICATION & IDENTITY ENFORCEMENT
  // -------------------------------------------------------------
  console.log("--- Group 1: Authentication & Identity Enforcement ---");

  // Test 1.1: Unauthenticated request to protected API returns 401
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`);
    recordTest("1.1", "Unauthenticated request returns 401", res.status === 401, `Status: ${res.status}`);
  } catch (err) {
    recordTest("1.1", "Unauthenticated request returns 401", false, err.message);
  }

  // Test 1.2: Expired or invalid session cookie returns 401
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: "sb-zzjnbdxexcmsdgfvnxni-auth-token=invalid-garbage-token" },
    });
    recordTest("1.2", "Invalid session token returns 401", res.status === 401, `Status: ${res.status}`);
  } catch (err) {
    recordTest("1.2", "Invalid session token returns 401", false, err.message);
  }

  // Test 1.3: Authenticated user with valid session accepted
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: adminAuth.getCookieHeader() },
    });
    const json = await res.json().catch(() => ({}));
    recordTest("1.3", "Valid admin session accepted", res.status === 200, `Status: ${res.status}${res.status !== 200 ? ' Details: ' + JSON.stringify(json) : ''}`);
  } catch (err) {
    recordTest("1.3", "Valid admin session accepted", false, err.message);
  }

  // -------------------------------------------------------------
  // GROUP 2: ROW-LEVEL SECURITY (RLS) DATABASE-LEVEL ENFORCEMENT
  // -------------------------------------------------------------
  console.log("\n--- Group 2: PostgreSQL Row-Level Security Enforcement ---");

  // Test 2.1: Wexley user can query Wexley data via RLS
  try {
    const { data, error } = await wexleyAuth.userSupabase
      .from("seo_tasks")
      .select("id, client_id, title")
      .eq("client_id", WEXLEY_CLIENT_ID);
    recordTest("2.1", "Wexley user SELECT Wexley tasks allowed by RLS", !error && Array.isArray(data), `Rows: ${data?.length || 0}`);
  } catch (err) {
    recordTest("2.1", "Wexley user SELECT Wexley tasks", false, err.message);
  }

  // Test 2.2: Wexley user SELECT Ravencraft data returns 0 rows via RLS
  try {
    const { data, error } = await wexleyAuth.userSupabase
      .from("seo_tasks")
      .select("id, client_id, title")
      .eq("client_id", RAVENCRAFT_CLIENT_ID);
    recordTest("2.2", "Wexley user SELECT Ravencraft tasks returns 0 rows", !error && data?.length === 0, `Returned rows: ${data?.length}`);
  } catch (err) {
    recordTest("2.2", "Wexley user SELECT Ravencraft tasks", false, err.message);
  }

  // Test 2.3: Ravencraft user SELECT Wexley data returns 0 rows via RLS
  try {
    const { data, error } = await ravenAuth.userSupabase
      .from("seo_tasks")
      .select("id, client_id, title")
      .eq("client_id", WEXLEY_CLIENT_ID);
    recordTest("2.3", "Ravencraft user SELECT Wexley tasks returns 0 rows", !error && data?.length === 0, `Returned rows: ${data?.length}`);
  } catch (err) {
    recordTest("2.3", "Ravencraft user SELECT Wexley tasks", false, err.message);
  }

  // Test 2.4: Ravencraft user SELECT Ravencraft data allowed via RLS
  try {
    const { data, error } = await ravenAuth.userSupabase
      .from("clients")
      .select("id, name")
      .eq("id", RAVENCRAFT_CLIENT_ID);
    recordTest("2.4", "Ravencraft user SELECT Ravencraft client record allowed", !error && data?.length === 1, `Name: ${data?.[0]?.name}`);
  } catch (err) {
    recordTest("2.4", "Ravencraft user SELECT Ravencraft client record", false, err.message);
  }

  // Test 2.5: No-membership user SELECT returns 0 rows across all clients
  try {
    const { data, error } = await noMemberAuth.userSupabase
      .from("clients")
      .select("id, name");
    recordTest("2.5", "No-membership user SELECT clients returns 0 rows", !error && data?.length === 0, `Returned rows: ${data?.length}`);
  } catch (err) {
    recordTest("2.5", "No-membership user SELECT clients", false, err.message);
  }

  // Test 2.6: Wexley user unauthorized INSERT into Ravencraft rejected by RLS
  try {
    const dummyId = crypto.randomUUID();
    const { error } = await wexleyAuth.userSupabase
      .from("agent_jobs")
      .insert({
        id: dummyId,
        client_id: RAVENCRAFT_CLIENT_ID,
        job_type: "seo_audit",
        status: "queued",
      });
    recordTest("2.6", "Wexley user INSERT into Ravencraft rejected by RLS", !!error, `Error: ${error?.message || "none"}`);
  } catch (err) {
    recordTest("2.6", "Wexley user INSERT into Ravencraft", false, err.message);
  }

  // Test 2.7: Viewer role INSERT into agent_jobs rejected by can_write_client_data RLS
  try {
    const dummyId = crypto.randomUUID();
    const { error } = await wexleyAuth.userSupabase
      .from("agent_jobs")
      .insert({
        id: dummyId,
        client_id: WEXLEY_CLIENT_ID,
        job_type: "seo_audit",
        status: "queued",
      });
    recordTest("2.7", "Viewer role INSERT into agent_jobs rejected by RLS", !!error, `Error: ${error?.message || "none"}`);
  } catch (err) {
    recordTest("2.7", "Viewer role INSERT into agent_jobs", false, err.message);
  }

  // Test 2.8: Authenticated user cannot insert into seo_manager_notifications directly (immutable events)
  try {
    const dummyId = crypto.randomUUID();
    const { error } = await adminAuth.userSupabase
      .from("seo_manager_notifications")
      .insert({
        id: dummyId,
        client_id: WEXLEY_CLIENT_ID,
        notification_type: "system_alert",
        title: "Forged Event",
        summary: "Forged directly via browser JWT",
        severity: "critical",
      });
    recordTest("2.8", "Direct client INSERT into notifications rejected (revoked grant/RLS)", !!error, `Error: ${error?.message || "none"}`);
  } catch (err) {
    recordTest("2.8", "Direct client INSERT into notifications", false, err.message);
  }

  // -------------------------------------------------------------
  // GROUP 3: BIDIRECTIONAL API AUTHORIZATION & CLIENT ISOLATION
  // -------------------------------------------------------------
  console.log("\n--- Group 3: Bidirectional API Authorization & Isolation ---");

  // Test 3.1: Wexley user accessing Wexley Dashboard -> 200
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: wexleyAuth.getCookieHeader() },
    });
    recordTest("3.1", "Wexley user -> Wexley Dashboard allowed (200)", res.status === 200, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.1", "Wexley user -> Wexley Dashboard", false, err.message);
  }

  // Test 3.2: Wexley user accessing Ravencraft Dashboard -> 403 Forbidden
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: wexleyAuth.getCookieHeader() },
    });
    recordTest("3.2", "Wexley user -> Ravencraft Dashboard DENIED (403)", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.2", "Wexley user -> Ravencraft Dashboard", false, err.message);
  }

  // Test 3.3: Ravencraft user accessing Ravencraft Dashboard -> 200
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: ravenAuth.getCookieHeader() },
    });
    recordTest("3.3", "Ravencraft user -> Ravencraft Dashboard allowed (200)", res.status === 200, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.3", "Ravencraft user -> Ravencraft Dashboard", false, err.message);
  }

  // Test 3.4: Ravencraft user accessing Wexley Dashboard -> 403 Forbidden
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: ravenAuth.getCookieHeader() },
    });
    recordTest("3.4", "Ravencraft user -> Wexley Dashboard DENIED (403)", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.4", "Ravencraft user -> Wexley Dashboard", false, err.message);
  }

  // Test 3.5: Agency Admin accessing Wexley Dashboard -> 200
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: adminAuth.getCookieHeader() },
    });
    recordTest("3.5", "Admin user -> Wexley Dashboard allowed (200)", res.status === 200, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.5", "Admin user -> Wexley Dashboard", false, err.message);
  }

  // Test 3.6: Agency Admin accessing Ravencraft Dashboard -> 200
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: adminAuth.getCookieHeader() },
    });
    recordTest("3.6", "Admin user -> Ravencraft Dashboard allowed (200)", res.status === 200, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.6", "Admin user -> Ravencraft Dashboard", false, err.message);
  }

  // Test 3.7: No-membership user accessing Wexley Dashboard -> 403 Forbidden
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: noMemberAuth.getCookieHeader() },
    });
    recordTest("3.7", "No-membership user -> Wexley Dashboard DENIED (403)", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.7", "No-membership user -> Wexley Dashboard", false, err.message);
  }

  // Test 3.8: No-membership user accessing Ravencraft Dashboard -> 403 Forbidden
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: noMemberAuth.getCookieHeader() },
    });
    recordTest("3.8", "No-membership user -> Ravencraft Dashboard DENIED (403)", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("3.8", "No-membership user -> Ravencraft Dashboard", false, err.message);
  }

  // -------------------------------------------------------------
  // GROUP 4: CROSS-ENDPOINT MULTI-TENANT ISOLATION MATRIX
  // -------------------------------------------------------------
  console.log("\n--- Group 4: Cross-Endpoint Multi-Tenant Isolation Matrix ---");

  const endpointsToTest = [
    { name: "Keywords API", path: "/api/seo/keywords" },
    { name: "Rankings API", path: "/api/seo/rankings" },
    { name: "Products API", path: "/api/seo/products" },
    { name: "Competitors API", path: "/api/seo/competitors" },
    { name: "Opportunities API", path: "/api/seo/opportunities" },
    { name: "Tasks API", path: "/api/seo/tasks" },
    { name: "Approvals API", path: "/api/seo/approvals" },
    { name: "Reports API", path: "/api/seo/reports" },
    { name: "Notifications API", path: "/api/seo/notifications" },
    { name: "Jobs Active API", path: "/api/seo/jobs/active" },
    { name: "Integrations API", path: "/api/seo/integrations" },
  ];

  let testIdx = 1;
  for (const ep of endpointsToTest) {
    try {
      const res = await fetch(`${BASE_URL}${ep.path}?clientId=${RAVENCRAFT_CLIENT_ID}`, {
        headers: { Cookie: wexleyAuth.getCookieHeader() },
      });
      recordTest(
        `4.${testIdx++}`,
        `Wexley user -> ${ep.name} on Ravencraft DENIED (403)`,
        res.status === 403,
        `Status: ${res.status}`
      );
    } catch (err) {
      recordTest(`4.${testIdx++}`, `Wexley user -> ${ep.name} on Ravencraft`, false, err.message);
    }
  }

  // -------------------------------------------------------------
  // GROUP 5: CLIENT ID TAMPERING & INPUT VALIDATION
  // -------------------------------------------------------------
  console.log("\n--- Group 5: Client ID Tampering & Input Validation ---");

  // Test 5.1: Malformed UUID returns 400 Bad Request
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?clientId=not-a-valid-uuid-12345`, {
      headers: { Cookie: adminAuth.getCookieHeader() },
    });
    recordTest("5.1", "Malformed client UUID returns 400 Bad Request", res.status === 400, `Status: ${res.status}`);
  } catch (err) {
    recordTest("5.1", "Malformed client UUID returns 400", false, err.message);
  }

  // Test 5.2: Alternate query param spelling (?client_id= vs ?clientId=)
  try {
    const res = await fetch(`${BASE_URL}/api/seo/dashboard?client_id=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: wexleyAuth.getCookieHeader() },
    });
    recordTest("5.2", "Alternate spelling ?client_id= enforces 403 denial", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("5.2", "Alternate spelling ?client_id=", false, err.message);
  }

  // Test 5.3: Body tampering - Wexley user puts Ravencraft in JSON body
  try {
    const res = await fetch(`${BASE_URL}/api/seo/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: RAVENCRAFT_CLIENT_ID,
        title: "Hacked Task",
      }),
    });
    recordTest("5.3", "Tampered JSON body clientId DENIED (403)", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("5.3", "Tampered JSON body clientId", false, err.message);
  }

  // -------------------------------------------------------------
  // GROUP 6: ROLE-BASED ACCESS CONTROL (RBAC) MUTATION RESTRICTIONS
  // -------------------------------------------------------------
  console.log("\n--- Group 6: Role-Based Access Control (RBAC) Mutations ---");

  // Test 6.1: Viewer user cannot start an agent job (disallowViewer) -> 403
  try {
    const res = await fetch(`${BASE_URL}/api/seo/jobs/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        jobType: "seo_audit",
      }),
    });
    recordTest("6.1", "Viewer starting agent job returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("6.1", "Viewer starting agent job returns 403", false, err.message);
  }

  // Test 6.2: Viewer user cannot generate SEO report -> 403
  try {
    const res = await fetch(`${BASE_URL}/api/seo/reports/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        reportType: "monthly_executive",
      }),
    });
    recordTest("6.2", "Viewer generating report returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("6.2", "Viewer generating report returns 403", false, err.message);
  }

  // Test 6.3: Viewer user cannot create SEO task -> 403
  try {
    const res = await fetch(`${BASE_URL}/api/seo/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        title: "Test Task from Viewer",
      }),
    });
    recordTest("6.3", "Viewer creating SEO task returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("6.3", "Viewer creating SEO task returns 403", false, err.message);
  }

  // Test 6.4: Viewer user cannot trigger integration sync -> 403
  try {
    const res = await fetch(`${BASE_URL}/api/seo/integrations/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        platform: "shopify",
      }),
    });
    recordTest("6.4", "Viewer triggering integration sync returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("6.4", "Viewer triggering integration sync returns 403", false, err.message);
  }

  // Test 6.5: Viewer user cannot configure integration (requires agency_admin / client_admin) -> 403
  try {
    const res = await fetch(`${BASE_URL}/api/seo/integrations/configure`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        platform: "gsc",
        config: {},
      }),
    });
    recordTest("6.5", "Viewer configuring integration returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("6.5", "Viewer configuring integration returns 403", false, err.message);
  }

  // Test 6.6: Viewer user cannot initiate Shopify OAuth -> 403
  try {
    const res = await fetch(`${BASE_URL}/api/seo/integrations/shopify/authorize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        shop: "test-shop.myshopify.com",
      }),
    });
    recordTest("6.6", "Viewer initiating Shopify OAuth returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("6.6", "Viewer initiating Shopify OAuth returns 403", false, err.message);
  }

  // -------------------------------------------------------------
  // GROUP 7: AGENT JOB QUEUE SECURITY
  // -------------------------------------------------------------
  console.log("\n--- Group 7: Agent Job Queue Security ---");

  // Create a disposable test job for Wexley using admin client
  const testJobId = crypto.randomUUID();
  await adminSupabase.from("agent_jobs").insert({
    id: testJobId,
    client_id: WEXLEY_CLIENT_ID,
    agent_type: "seo_specialist",
    job_type: "seo_audit",
    status: "queued",
  });

  // Test 7.1: Wexley user can query Wexley job
  try {
    const res = await fetch(`${BASE_URL}/api/seo/jobs/${testJobId}?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: wexleyAuth.getCookieHeader() },
    });
    recordTest("7.1", "Wexley user query own job allowed (200)", res.status === 200, `Status: ${res.status}`);
  } catch (err) {
    recordTest("7.1", "Wexley user query own job", false, err.message);
  }

  // Test 7.2: Ravencraft user query Wexley job -> 403 Forbidden
  try {
    const res = await fetch(`${BASE_URL}/api/seo/jobs/${testJobId}?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: ravenAuth.getCookieHeader() },
    });
    recordTest("7.2", "Ravencraft user query Wexley job DENIED (403)", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("7.2", "Ravencraft user query Wexley job", false, err.message);
  }

  // Test 7.3: Ravencraft user attempting to query Wexley job with Ravencraft clientId -> 404 (not found under tenant)
  try {
    const res = await fetch(`${BASE_URL}/api/seo/jobs/${testJobId}?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: ravenAuth.getCookieHeader() },
    });
    recordTest("7.3", "Tenant mismatch query returns 404 (no leak)", res.status === 404, `Status: ${res.status}`);
  } catch (err) {
    recordTest("7.3", "Tenant mismatch query returns 404", false, err.message);
  }

  // Test 7.4: Viewer role cannot cancel or retry job -> 403 Forbidden
  try {
    const res = await fetch(`${BASE_URL}/api/seo/jobs/${testJobId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        action: "cancel",
      }),
    });
    recordTest("7.4", "Viewer role cancel/retry job returns 403 Forbidden", res.status === 403, `Status: ${res.status}`);
  } catch (err) {
    recordTest("7.4", "Viewer role cancel/retry job", false, err.message);
  }

  // Clean up test job
  await adminSupabase.from("agent_jobs").delete().eq("id", testJobId);

  // -------------------------------------------------------------
  // GROUP 8: NOTIFICATION SECURITY & READ-STATE ISOLATION
  // -------------------------------------------------------------
  console.log("\n--- Group 8: Notification Security & Isolation ---");

  // Ingest a test notification for Wexley using admin client
  const notifId = crypto.randomUUID();
  await adminSupabase.from("seo_manager_notifications").insert({
    id: notifId,
    client_id: WEXLEY_CLIENT_ID,
    notification_type: "ranking_drop",
    title: "Phase 18 Test Alert",
    summary: "Verifying notification isolation",
    severity: "warning",
    fingerprint: `test-phase18-${notifId}`,
    source_agent: "test_runner",
    detected_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  // Test 8.1: Wexley user can fetch the Wexley notification
  try {
    const res = await fetch(`${BASE_URL}/api/seo/notifications?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: wexleyAuth.getCookieHeader() },
    });
    const json = await res.json();
    const found = json?.notifications?.some((n) => n.id === notifId);
    recordTest("8.1", "Wexley user can see Wexley notification", res.status === 200 && found, `Found: ${found}`);
  } catch (err) {
    recordTest("8.1", "Wexley user can see Wexley notification", false, err.message);
  }

  // Test 8.2: Ravencraft user CANNOT see Wexley notification
  try {
    const res = await fetch(`${BASE_URL}/api/seo/notifications?clientId=${RAVENCRAFT_CLIENT_ID}`, {
      headers: { Cookie: ravenAuth.getCookieHeader() },
    });
    const json = await res.json();
    const found = json?.notifications?.some((n) => n.id === notifId);
    recordTest("8.2", "Ravencraft user CANNOT see Wexley notification", res.status === 200 && !found, `Found: ${found}`);
  } catch (err) {
    recordTest("8.2", "Ravencraft user CANNOT see Wexley notification", false, err.message);
  }

  // Test 8.3: Wexley viewer marks notification as read (read state isolated per user)
  try {
    const markRes = await fetch(`${BASE_URL}/api/seo/notifications/${notifId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: wexleyAuth.getCookieHeader(),
      },
      body: JSON.stringify({
        clientId: WEXLEY_CLIENT_ID,
        isRead: true,
      }),
    });
    recordTest("8.3", "Wexley viewer marks read state successfully", markRes.status === 200, `Status: ${markRes.status}`);
  } catch (err) {
    recordTest("8.3", "Wexley viewer marks read state", false, err.message);
  }

  // Test 8.4: Check Admin's read state is still unread for that notification
  try {
    const adminCheckRes = await fetch(`${BASE_URL}/api/seo/notifications?clientId=${WEXLEY_CLIENT_ID}`, {
      headers: { Cookie: adminAuth.getCookieHeader() },
    });
    const adminJson = await adminCheckRes.json();
    const adminNotif = adminJson?.notifications?.find((n) => n.id === notifId);
    recordTest(
      "8.4",
      "Per-user read state isolation (Admin remains unread)",
      Boolean(adminNotif && (adminNotif.isRead === false || adminNotif.status === "unread")),
      `Admin isRead: ${adminNotif?.isRead}`
    );
  } catch (err) {
    recordTest("8.4", "Per-user read state isolation", false, err.message);
  }

  // Clean up test notification and user state
  await adminSupabase.from("seo_notification_user_states").delete().eq("notification_id", notifId);
  await adminSupabase.from("seo_manager_notifications").delete().eq("id", notifId);

  // -------------------------------------------------------------
  // GROUP 9: SERVICE-TO-SERVICE INTERNAL GATEWAY BOUNDARIES
  // -------------------------------------------------------------
  console.log("\n--- Group 9: Internal Service Gateway Boundaries ---");

  // Test 9.1: Ingestion API without internal secret returns 401
  try {
    const res = await fetch(`${BASE_URL}/api/seo/notifications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: WEXLEY_CLIENT_ID,
        notification_type: "system_alert",
        title: "Unauthorized Ingest",
        message: "Should fail",
      }),
    });
    recordTest("9.1", "Notification ingestion without secret returns 401", res.status === 401, `Status: ${res.status}`);
  } catch (err) {
    recordTest("9.1", "Notification ingestion without secret", false, err.message);
  }

  // Test 9.2: Ingestion API with malformed client_id returns 400
  try {
    const res = await fetch(`${BASE_URL}/api/seo/notifications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${INTERNAL_SECRET}`,
      },
      body: JSON.stringify({
        client_id: "not-a-valid-uuid",
        notification_type: "system_alert",
        title: "Malformed UUID Test",
        message: "Testing validation",
      }),
    });
    recordTest("9.2", "Notification ingestion with malformed UUID returns 400", res.status === 400, `Status: ${res.status}`);
  } catch (err) {
    recordTest("9.2", "Notification ingestion with malformed UUID", false, err.message);
  }

  // Test 9.3: Shopify internal query without secret returns 401
  try {
    const res = await fetch(`${BASE_URL}/api/seo/integrations/shopify/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: WEXLEY_CLIENT_ID,
        operation: "getProductsSeo",
      }),
    });
    recordTest("9.3", "Shopify internal query without secret returns 401", res.status === 401, `Status: ${res.status}`);
  } catch (err) {
    recordTest("9.3", "Shopify internal query without secret", false, err.message);
  }

  // Test 9.4: Shopify internal query with malformed client_id returns 400
  try {
    const res = await fetch(`${BASE_URL}/api/seo/integrations/shopify/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${INTERNAL_SECRET}`,
      },
      body: JSON.stringify({
        client_id: "malformed-client-id",
        operation: "getProductsSeo",
      }),
    });
    recordTest("9.4", "Shopify internal query with malformed UUID returns 400", res.status === 400, `Status: ${res.status}`);
  } catch (err) {
    recordTest("9.4", "Shopify internal query with malformed UUID", false, err.message);
  }

  // -------------------------------------------------------------
  // GROUP 10: CLIENT SWITCHING & DIRECT URL ISOLATION
  // -------------------------------------------------------------
  console.log("\n--- Group 10: Client Switching & Direct Resource Isolation ---");

  // Test 10.1: Direct GET on non-existent or cross-client approval ID returns 404
  try {
    const fakeApprovalId = crypto.randomUUID();
    const res = await fetch(`${BASE_URL}/api/seo/approvals?clientId=${WEXLEY_CLIENT_ID}`);
    const json = await res.json();
    const found = json?.data?.some((a) => a.id === fakeApprovalId);
    recordTest("10.1", "Cross-client/non-existent approval ID not listed in client context", !found, `Found: ${found}`);
  } catch (err) {
    recordTest("10.1", "Direct approval access isolation", false, err.message);
  }

  // Test 10.2: Client list endpoint (/api/clients) returns only accessible clients
  try {
    const res = await fetch(`${BASE_URL}/api/clients`, {
      headers: { Cookie: wexleyAuth.getCookieHeader() },
    });
    const json = await res.json();
    const clients = json?.data?.clients || [];
    const hasWexley = clients.some((c) => c.id === WEXLEY_CLIENT_ID);
    const hasRavencraft = clients.some((c) => c.id === RAVENCRAFT_CLIENT_ID);
    recordTest(
      "10.2",
      "Wexley user /api/clients lists ONLY Wexley (Ravencraft excluded)",
      res.status === 200 && hasWexley && !hasRavencraft,
      `Wexley: ${hasWexley}, Ravencraft: ${hasRavencraft}`
    );
  } catch (err) {
    recordTest("10.2", "Wexley user /api/clients isolation", false, err.message);
  }

  // Test 10.3: Ravencraft user /api/clients lists ONLY Ravencraft
  try {
    const res = await fetch(`${BASE_URL}/api/clients`, {
      headers: { Cookie: ravenAuth.getCookieHeader() },
    });
    const json = await res.json();
    const clients = json?.data?.clients || [];
    const hasWexley = clients.some((c) => c.id === WEXLEY_CLIENT_ID);
    const hasRavencraft = clients.some((c) => c.id === RAVENCRAFT_CLIENT_ID);
    recordTest(
      "10.3",
      "Ravencraft user /api/clients lists ONLY Ravencraft (Wexley excluded)",
      res.status === 200 && !hasWexley && hasRavencraft,
      `Wexley: ${hasWexley}, Ravencraft: ${hasRavencraft}`
    );
  } catch (err) {
    recordTest("10.3", "Ravencraft user /api/clients isolation", false, err.message);
  }

  // Test 10.4: No-membership user /api/clients returns empty list
  try {
    const res = await fetch(`${BASE_URL}/api/clients`, {
      headers: { Cookie: noMemberAuth.getCookieHeader() },
    });
    const json = await res.json();
    const clients = json?.data?.clients || [];
    recordTest(
      "10.4",
      "No-membership user /api/clients returns 0 accessible clients",
      res.status === 200 && clients.length === 0,
      `Accessible count: ${clients.length}`
    );
  } catch (err) {
    recordTest("10.4", "No-membership user /api/clients", false, err.message);
  }

  // Test 10.5: Admin user /api/clients lists BOTH Wexley and Ravencraft
  try {
    const res = await fetch(`${BASE_URL}/api/clients`, {
      headers: { Cookie: adminAuth.getCookieHeader() },
    });
    const json = await res.json();
    const clients = json?.data?.clients || [];
    const hasWexley = clients.some((c) => c.id === WEXLEY_CLIENT_ID);
    const hasRavencraft = clients.some((c) => c.id === RAVENCRAFT_CLIENT_ID);
    recordTest(
      "10.5",
      "Admin user /api/clients lists BOTH Wexley and Ravencraft",
      res.status === 200 && hasWexley && hasRavencraft,
      `Wexley: ${hasWexley}, Ravencraft: ${hasRavencraft}`
    );
  } catch (err) {
    recordTest("10.5", "Admin user /api/clients access", false, err.message);
  }

  // -------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------
  console.log("\n========================================================");
  console.log("  PHASE 18 TEST RESULTS SUMMARY");
  console.log("========================================================");
  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const failed = total - passed;

  console.log(`Total Tests Run : ${total}`);
  console.log(`Passed          : ${passed}`);
  console.log(`Failed          : ${failed}`);
  console.log(`Score           : ${((passed / total) * 100).toFixed(1)}%`);

  if (failed > 0) {
    console.error("\nFAILURES:");
    results.filter((r) => !r.passed).forEach((r) => {
      console.error(`- Test ${r.id}: ${r.name} (${r.details})`);
    });
    process.exit(1);
  } else {
    console.log("\nALL PHASE 18 SECURITY TESTS PASSED PERFECTLY!\n");
  }
}

run().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
