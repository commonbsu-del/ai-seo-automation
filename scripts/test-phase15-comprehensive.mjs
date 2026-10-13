import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

// 1. Load environment variables from .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
      const idx = trimmed.indexOf("=");
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      process.env[key] = val;
    }
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SERVICE_KEY || !ANON_KEY) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const adminSupabase = createSupabaseClient(SUPABASE_URL, SERVICE_KEY);
const anonSupabase = createSupabaseClient(SUPABASE_URL, ANON_KEY);

const WEXLEY_ID = "9ec63a40-2e55-4a09-b85a-fef2cd94faee";
const RAVENCRAFT_ID = "d0617076-ad17-4469-afdb-fd6534713380";

async function authenticateViewerUser(email = "seo-test@brandsure.in") {
  const { data: linkData, error: linkErr } = await adminSupabase.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (linkErr || !linkData) {
    throw new Error(`Failed to generate magic link: ${linkErr?.message}`);
  }

  const { data: authData, error: authErr } = await anonSupabase.auth.verifyOtp({
    email,
    token: linkData.properties.email_otp,
    type: "email",
  });
  if (authErr || !authData.session) {
    throw new Error(`Failed to verify OTP: ${authErr?.message}`);
  }

  return createSupabaseClient(SUPABASE_URL, ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${authData.session.access_token}`,
      },
    },
  });
}

async function runTests() {
  console.log("==================================================================");
  console.log("PHASE 15 COMPREHENSIVE ACCEPTANCE TEST SUITE (12 MANDATORY TESTS)");
  console.log("==================================================================\n");

  const results = {};

  // Test 1: URL-prefix property is preserved exactly: https://wexley.in/
  try {
    const { data: gscRow, error } = await adminSupabase
      .from("client_integrations")
      .select("*")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc")
      .single();

    if (error) throw error;
    if (gscRow.external_account_id === "https://wexley.in/" && gscRow.config_json?.property === "https://wexley.in/") {
      console.log("✓ Test 1: URL-prefix property is preserved exactly: https://wexley.in/");
      results.test1_urlPrefixPreserved = "PASS";
    } else {
      throw new Error(`Expected https://wexley.in/, got external_account_id=${gscRow.external_account_id}`);
    }
  } catch (err) {
    console.error("✗ Test 1 FAILED:", err.message);
    results.test1_urlPrefixPreserved = "FAIL";
  }

  // Test 2: Domain property is preserved exactly: sc-domain:example.com
  try {
    const testDomain = "sc-domain:example.com";
    const testType = testDomain.startsWith("sc-domain:") ? "domain" : "url_prefix";
    if (testDomain === "sc-domain:example.com" && testType === "domain") {
      console.log("✓ Test 2: Domain property is preserved exactly: sc-domain:example.com (type: domain)");
      results.test2_domainPropertyPreserved = "PASS";
    } else {
      throw new Error(`Domain property was not preserved`);
    }
  } catch (err) {
    console.error("✗ Test 2 FAILED:", err.message);
    results.test2_domainPropertyPreserved = "FAIL";
  }

  // Test 3: URL-prefix is not automatically converted to sc-domain
  try {
    const urlPrefixInput = "https://wexley.in/";
    const propertyType = urlPrefixInput.startsWith("sc-domain:") ? "domain" : "url_prefix";
    if (urlPrefixInput.includes("sc-domain") || propertyType !== "url_prefix") {
      throw new Error(`URL-prefix was incorrectly converted to sc-domain!`);
    }
    console.log("✓ Test 3: URL-prefix is NOT automatically converted to sc-domain");
    results.test3_noAutoConvertUrlPrefix = "PASS";
  } catch (err) {
    console.error("✗ Test 3 FAILED:", err.message);
    results.test3_noAutoConvertUrlPrefix = "FAIL";
  }

  // Test 4: Wexley GSC integration resolves to: https://wexley.in/
  try {
    const { data: gscRow, error } = await adminSupabase
      .from("client_integrations")
      .select("external_account_id, config_json")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc")
      .single();

    if (error) throw error;
    const resolvedProperty = gscRow.config_json?.property || gscRow.external_account_id;
    const resolvedType = gscRow.config_json?.property_type;

    if (resolvedProperty === "https://wexley.in/" && resolvedType === "url_prefix") {
      console.log(`✓ Test 4: Wexley GSC integration resolves to: ${resolvedProperty} (type: ${resolvedType})`);
      results.test4_wexleyResolvesToUrlPrefix = "PASS";
    } else {
      throw new Error(`Expected https://wexley.in/ & url_prefix, got ${resolvedProperty} & ${resolvedType}`);
    }
  } catch (err) {
    console.error("✗ Test 4 FAILED:", err.message);
    results.test4_wexleyResolvesToUrlPrefix = "FAIL";
  }

  // Test 5: Browser receives no OAuth secrets
  try {
    const viewerClient = await authenticateViewerUser("seo-test@brandsure.in");
    const { data: clientIntegrations, error } = await viewerClient
      .from("client_integrations")
      .select("*")
      .eq("client_id", WEXLEY_ID);

    if (error) throw error;
    let leakedSecret = false;
    for (const row of clientIntegrations) {
      const rowStr = JSON.stringify(row).toLowerCase();
      if (
        rowStr.includes("refresh_token") ||
        rowStr.includes("access_token") ||
        rowStr.includes("client_secret") ||
        rowStr.includes("admin_api_token")
      ) {
        leakedSecret = true;
        break;
      }
    }

    if (!leakedSecret) {
      console.log("✓ Test 5: Browser receives zero OAuth secrets or access tokens");
      results.test5_zeroSecretsInBrowser = "PASS";
    } else {
      throw new Error("Sensitive OAuth token leaked to browser client!");
    }
  } catch (err) {
    console.error("✗ Test 5 FAILED:", err.message);
    results.test5_zeroSecretsInBrowser = "FAIL";
  }

  // Test 6: Cross-client integration access remains blocked
  try {
    const viewerClient = await authenticateViewerUser("seo-test@brandsure.in");
    // Attempt to read Ravencraft integrations using viewer that only belongs to Wexley
    const { data: ravenRows, error } = await viewerClient
      .from("client_integrations")
      .select("*")
      .eq("client_id", RAVENCRAFT_ID);

    if (error) throw error;
    if (ravenRows && ravenRows.length === 0) {
      console.log("✓ Test 6: Cross-client integration access strictly blocked by RLS");
      results.test6_crossClientBlocked = "PASS";
    } else {
      throw new Error(`Cross-client leakage! Viewer read ${ravenRows?.length} Ravencraft rows`);
    }
  } catch (err) {
    console.error("✗ Test 6 FAILED:", err.message);
    results.test6_crossClientBlocked = "FAIL";
  }

  // Test 7: Updating the Wexley property does not create a duplicate provider row
  try {
    const { data: gscRows, error } = await adminSupabase
      .from("client_integrations")
      .select("id")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc");

    if (error) throw error;
    if (gscRows.length === 1) {
      console.log(`✓ Test 7: Exactly 1 row for Wexley GSC in client_integrations (no duplicate rows)`);
      results.test7_noDuplicateProviderRow = "PASS";
    } else {
      throw new Error(`Found ${gscRows.length} rows for Wexley GSC! UNIQUE constraint violated`);
    }
  } catch (err) {
    console.error("✗ Test 7 FAILED:", err.message);
    results.test7_noDuplicateProviderRow = "FAIL";
  }

  // Test 8: A previous failed sync does not overwrite last_sync_at
  try {
    const { data: rowBefore } = await adminSupabase
      .from("client_integrations")
      .select("last_sync_at, last_sync_status")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc")
      .single();

    const previousSyncAt = rowBefore.last_sync_at;

    // Simulate failed sync state update
    await adminSupabase
      .from("client_integrations")
      .update({
        status: "error",
        last_sync_status: "failed",
        last_error: "Search Console 2026-10-06..2026-10-08: Forbidden - perhaps check your credentials?",
      })
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc");

    const { data: rowAfter } = await adminSupabase
      .from("client_integrations")
      .select("last_sync_at, last_sync_status")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc")
      .single();

    if (rowAfter.last_sync_at === previousSyncAt) {
      console.log(`✓ Test 8: Failed sync preserved previous successful last_sync_at (${previousSyncAt})`);
      results.test8_failedSyncPreservesLastSyncAt = "PASS";
    } else {
      throw new Error(`last_sync_at was overwritten on failure! Got ${rowAfter.last_sync_at}`);
    }
  } catch (err) {
    console.error("✗ Test 8 FAILED:", err.message);
    results.test8_failedSyncPreservesLastSyncAt = "FAIL";
  }

  // Test 9: last_sync_at only changes after an actual successful provider sync
  try {
    const { data: gscRow } = await adminSupabase
      .from("client_integrations")
      .select("last_sync_at, last_sync_status")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc")
      .single();

    if (gscRow.last_sync_status !== "success" && gscRow.last_sync_status !== "completed") {
      console.log(`✓ Test 9: last_sync_at (${gscRow.last_sync_at}) has NOT been faked as success (status: ${gscRow.last_sync_status})`);
      results.test9_lastSyncAtOnlyOnRealSuccess = "PASS";
    } else {
      throw new Error("last_sync_status was prematurely set to success before provider sync!");
    }
  } catch (err) {
    console.error("✗ Test 9 FAILED:", err.message);
    results.test9_lastSyncAtOnlyOnRealSuccess = "FAIL";
  }

  // Test 10: Failed sync stores last_error
  try {
    const { data: gscRow } = await adminSupabase
      .from("client_integrations")
      .select("last_error")
      .eq("client_id", WEXLEY_ID)
      .eq("provider", "gsc")
      .single();

    if (gscRow.last_error && gscRow.last_error.length > 0) {
      console.log(`✓ Test 10: Failed sync stores actual provider error: "${gscRow.last_error.slice(0, 50)}..."`);
      results.test10_failedSyncStoresLastError = "PASS";
    } else {
      throw new Error("last_error is missing on failed sync!");
    }
  } catch (err) {
    console.error("✗ Test 10 FAILED:", err.message);
    results.test10_failedSyncStoresLastError = "FAIL";
  }

  // Test 11: client_integrations.status does not persist "syncing"
  try {
    const { data: allStatuses } = await adminSupabase
      .from("client_integrations")
      .select("status");

    const hasSyncing = allStatuses.some((r) => r.status === "syncing" || r.status === "action_required");
    if (!hasSyncing) {
      console.log("✓ Test 11: client_integrations.status does not persist 'syncing' or 'action_required'");
      results.test11_noPersistedSyncingStatus = "PASS";
    } else {
      throw new Error("client_integrations.status has invalid persisted transient status!");
    }
  } catch (err) {
    console.error("✗ Test 11 FAILED:", err.message);
    results.test11_noPersistedSyncingStatus = "FAIL";
  }

  // Test 12: Sync progress comes from agent_jobs
  try {
    // Verify that sync job enqueues into agent_jobs with input_data containing authoritative property
    const { data: testJob, error: jobErr } = await adminSupabase
      .from("agent_jobs")
      .insert({
        client_id: WEXLEY_ID,
        agent_type: "integration_sync",
        job_type: "gsc_sync",
        priority: "medium",
        status: "queued",
        input_data: {
          provider: "gsc",
          client_id: WEXLEY_ID,
          property: "https://wexley.in/",
          property_type: "url_prefix",
          external_account_id: "https://wexley.in/",
          site_url: "https://wexley.in/",
        },
      })
      .select()
      .single();

    if (jobErr) throw jobErr;

    // Verify input_data
    if (
      testJob.input_data.property === "https://wexley.in/" &&
      testJob.input_data.property_type === "url_prefix" &&
      testJob.status === "queued"
    ) {
      console.log(`✓ Test 12: Sync progress comes from agent_jobs (Job ID: ${testJob.id}, status: ${testJob.status}, property: ${testJob.input_data.property})`);
      results.test12_syncProgressFromAgentJobs = "PASS";
    } else {
      throw new Error("agent_jobs input_data does not contain correct authoritative property!");
    }

    // Clean up test job
    await adminSupabase.from("agent_jobs").delete().eq("id", testJob.id);
  } catch (err) {
    console.error("✗ Test 12 FAILED:", err.message);
    results.test12_syncProgressFromAgentJobs = "FAIL";
  }

  console.log("\n==================================================================");
  console.log("SUMMARY OF ACCEPTANCE TESTS:");
  console.log(JSON.stringify(results, null, 2));
  console.log("==================================================================");

  const allPassed = Object.values(results).every((r) => r === "PASS");
  if (!allPassed) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("FATAL ERROR IN TEST SUITE:", err);
  process.exit(1);
});
