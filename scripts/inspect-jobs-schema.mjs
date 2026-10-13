import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  console.log("=== CHECKING JOB TABLES IN SUPABASE ===");

  // 1. Check agent_jobs
  const { data: agentJobs, error: ajErr } = await supabase
    .from("agent_jobs")
    .select("*")
    .limit(10);

  if (ajErr) {
    console.log("Error querying agent_jobs:", ajErr.message);
  } else {
    console.log(`agent_jobs table EXISTS! Rows returned: ${agentJobs.length}`);
    if (agentJobs.length > 0) {
      console.log("Sample agent_jobs row:", JSON.stringify(agentJobs[0], null, 2));
    }
  }

  // 2. Check total agent_jobs count and status breakdown
  const { data: allJobs, error: countErr } = await supabase
    .from("agent_jobs")
    .select("id, client_id, agent_type, job_type, status, created_at, started_at, completed_at, error_message");

  if (!countErr && allJobs) {
    console.log(`Total agent_jobs count: ${allJobs.length}`);
    const statuses = {};
    const jobTypes = {};
    const agentTypes = {};
    allJobs.forEach(j => {
      statuses[j.status] = (statuses[j.status] || 0) + 1;
      jobTypes[j.job_type] = (jobTypes[j.job_type] || 0) + 1;
      agentTypes[j.agent_type] = (agentTypes[j.agent_type] || 0) + 1;
    });
    console.log("Status breakdown:", statuses);
    console.log("Job types:", jobTypes);
    console.log("Agent types:", agentTypes);
    console.log("All jobs:", JSON.stringify(allJobs, null, 2));
  }

  // 3. Check agent_runs
  const { data: agentRuns, error: arErr } = await supabase
    .from("agent_runs")
    .select("id, client_id, workflow_name, status, started_at, completed_at")
    .limit(5);

  if (arErr) {
    console.log("Error querying agent_runs:", arErr.message);
  } else {
    console.log(`agent_runs table EXISTS! Rows returned: ${agentRuns.length}`);
  }

  // 4. Check sync_runs or any other potential job table
  const { data: syncRuns, error: srErr } = await supabase
    .from("sync_runs")
    .select("id, sync_type, status, started_at, completed_at")
    .limit(5);

  if (!srErr) {
    console.log(`sync_runs table EXISTS! Rows returned: ${syncRuns.length}`);
  }
}

inspect();
