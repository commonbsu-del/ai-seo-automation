import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/types";

export type AgentJobStatus = "queued" | "running" | "completed" | "failed" | "cancelled" | "paused";
export type AgentJobPriority = "critical" | "high" | "medium" | "low";

export interface AgentJobRecord {
  id: string;
  clientId: string;
  agentType: string;
  jobType: string;
  priority: AgentJobPriority;
  status: AgentJobStatus;
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown>;
  errorMessage: string | null;
  agentRunId: string | null;
  scheduledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  retryCount: number;
  maxRetries: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobParams {
  clientId: string;
  agentType: string;
  jobType: string;
  priority?: AgentJobPriority;
  inputData?: Record<string, unknown>;
  deduplicate?: boolean;
}

/**
 * Maps database agent_jobs row to typed AgentJobRecord.
 */
function mapJobRow(row: Record<string, unknown>): AgentJobRecord {
  return {
    id: String(row.id),
    clientId: String(row.client_id),
    agentType: String(row.agent_type),
    jobType: String(row.job_type),
    priority: (String(row.priority || "medium")) as AgentJobPriority,
    status: (String(row.status || "queued")) as AgentJobStatus,
    inputData: (row.input_data && typeof row.input_data === "object" ? row.input_data : {}) as Record<string, unknown>,
    outputData: (row.output_data && typeof row.output_data === "object" ? row.output_data : {}) as Record<string, unknown>,
    errorMessage: row.error_message ? String(row.error_message) : null,
    agentRunId: row.agent_run_id ? String(row.agent_run_id) : null,
    scheduledAt: row.scheduled_at ? String(row.scheduled_at) : null,
    startedAt: row.started_at ? String(row.started_at) : null,
    completedAt: row.completed_at ? String(row.completed_at) : null,
    retryCount: Number(row.retry_count || 0),
    maxRetries: Number(row.max_retries || 3),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

/**
 * Fetches a single job strictly scoped to the active authorized client.
 * Returns null if not found or cross-client violation.
 */
export async function getJobById(clientId: string, jobId: string): Promise<AgentJobRecord | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("agent_jobs")
    .select("*")
    .eq("id", jobId)
    .eq("client_id", clientId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapJobRow(data as Record<string, unknown>);
}

/**
 * Searches for an active (queued or running) job for the specified client and job type.
 * Optional entity key/value can be checked in input_data (e.g. product_id or competitor_domain)
 * to support Browser Refresh Recovery and prevent duplicate runs.
 */
export async function getActiveJob(
  clientId: string,
  jobType: string,
  entityKey?: string,
  entityValue?: string
): Promise<AgentJobRecord | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("agent_jobs")
    .select("*")
    .eq("client_id", clientId)
    .eq("job_type", jobType)
    .in("status", ["queued", "running"])
    .order("created_at", { ascending: false })
    .limit(10);

  if (error || !data || data.length === 0) {
    return null;
  }

  if (!entityKey || !entityValue) {
    return mapJobRow(data[0] as Record<string, unknown>);
  }

  // Check matching entity in input_data
  const match = data.find((row) => {
    const input = (row.input_data && typeof row.input_data === "object" ? row.input_data : {}) as Record<string, unknown>;
    return String(input[entityKey]) === entityValue;
  });

  return match ? mapJobRow(match as Record<string, unknown>) : null;
}

/**
 * Enqueues a new background job into public.agent_jobs.
 * If deduplicate is true (default), checks whether an active equivalent job is already in flight.
 */
export async function createAgentJob({
  clientId,
  agentType,
  jobType,
  priority = "medium",
  inputData = {},
  deduplicate = true,
}: CreateJobParams): Promise<{ job: AgentJobRecord; reused: boolean }> {
  const supabase = await createClient();

  // Deduplication check: if an identical job is currently queued or running for this client, reuse it
  if (deduplicate) {
    const entityKey = Object.keys(inputData)[0];
    const entityValue = entityKey ? String(inputData[entityKey]) : undefined;
    const existing = await getActiveJob(clientId, jobType, entityKey, entityValue);

    if (existing) {
      return { job: existing, reused: true };
    }
  }

  const { data, error } = await supabase
    .from("agent_jobs")
    .insert({
      client_id: clientId,
      agent_type: agentType,
      job_type: jobType,
      priority,
      status: "queued",
      input_data: inputData as unknown as Json,
      output_data: {},
      error_data: {},
      retry_count: 0,
      max_retries: 3,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to enqueue background job");
  }

  return { job: mapJobRow(data as Record<string, unknown>), reused: false };
}

/**
 * Retrieves recent persisted jobs history for a client.
 */
export async function getClientJobsHistory(
  clientId: string,
  limit: number = 20
): Promise<AgentJobRecord[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("agent_jobs")
    .select("*")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  return data.map((d) => mapJobRow(d as Record<string, unknown>));
}
