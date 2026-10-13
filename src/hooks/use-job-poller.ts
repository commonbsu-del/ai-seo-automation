'use client';

import * as React from 'react';

export type JobStatus = 'idle' | 'queued' | 'running' | 'completed' | 'failed';

export interface PolledJobData {
  id: string;
  client_id: string;
  agent_type: string;
  job_type: string;
  priority: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  output_summary?: Record<string, unknown> | null;
}

export interface UseJobPollerOptions {
  clientId?: string;
  initialJobId?: string | null;
  pollIntervalMs?: number;
  onCompleted?: (job: PolledJobData) => void;
  onFailed?: (job: PolledJobData) => void;
}

export function useJobPoller({
  clientId,
  initialJobId,
  pollIntervalMs = 3000,
  onCompleted,
  onFailed,
}: UseJobPollerOptions = {}) {
  const [jobId, setJobId] = React.useState<string | null>(initialJobId || null);
  const [status, setStatus] = React.useState<JobStatus>(initialJobId ? 'queued' : 'idle');
  const [jobData, setJobData] = React.useState<PolledJobData | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Keep callback refs fresh to avoid stale closures
  const onCompletedRef = React.useRef(onCompleted);
  const onFailedRef = React.useRef(onFailed);
  React.useEffect(() => {
    onCompletedRef.current = onCompleted;
    onFailedRef.current = onFailed;
  }, [onCompleted, onFailed]);

  // Client switching & initialJobId sync during render phase to avoid cascading renders
  const [prevClientId, setPrevClientId] = React.useState(clientId);
  if (clientId !== prevClientId) {
    setPrevClientId(clientId);
    setJobId(null);
    setStatus('idle');
    setJobData(null);
    setErrorMessage(null);
  }

  const [prevInitialJobId, setPrevInitialJobId] = React.useState(initialJobId);
  if (initialJobId && initialJobId !== prevInitialJobId) {
    setPrevInitialJobId(initialJobId);
    setJobId(initialJobId);
    setStatus('queued');
    setErrorMessage(null);
  }

  // Polling loop
  React.useEffect(() => {
    if (!jobId || !clientId) return;
    if (status === 'completed' || status === 'failed') return;

    let isMounted = true;
    let timerId: NodeJS.Timeout | null = null;
    let consecutiveNetworkErrors = 0;

    const poll = async () => {
      try {
        const res = await fetch(`/api/seo/jobs/${jobId}?client_id=${encodeURIComponent(clientId)}`);
        const json = await res.json().catch(() => null);

        if (!isMounted) return;

        if (res.status === 404) {
          // Job not found or belongs to another client
          setStatus('failed');
          setErrorMessage('Job not found or access restricted.');
          return;
        }

        if (res.ok && json?.ok && json?.data) {
          consecutiveNetworkErrors = 0;
          const data: PolledJobData = json.data;
          setJobData(data);

          if (data.status === 'completed') {
            setStatus('completed');
            onCompletedRef.current?.(data);
            return;
          }

          if (data.status === 'failed' || data.status === 'cancelled') {
            setStatus('failed');
            setErrorMessage(data.error_message || 'The background job failed.');
            onFailedRef.current?.(data);
            return;
          }

          if (data.status === 'running') {
            setStatus('running');
          } else if (data.status === 'queued') {
            setStatus('queued');
          }
        } else {
          // Temporary network / response issue — do not immediately fail the job
          consecutiveNetworkErrors += 1;
          if (consecutiveNetworkErrors > 8) {
            setStatus('failed');
            setErrorMessage('Unable to connect to job service.');
            return;
          }
        }
      } catch {
        consecutiveNetworkErrors += 1;
        if (consecutiveNetworkErrors > 8) {
          setStatus('failed');
          setErrorMessage('Network connection lost while polling job.');
          return;
        }
      }

      if (isMounted) {
        timerId = setTimeout(poll, pollIntervalMs);
      }
    };

    // Kick off initial poll immediately
    poll();

    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [jobId, clientId, status, pollIntervalMs]);

  // Action to start a job
  const startJob = React.useCallback(
    async (params: {
      jobType: string;
      agentType?: string;
      priority?: 'critical' | 'high' | 'medium' | 'low';
      payload?: Record<string, unknown>;
      deduplicate?: boolean;
    }): Promise<{ jobId: string } | null> => {
      if (!clientId) {
        setErrorMessage('No active client selected.');
        setStatus('failed');
        return null;
      }

      setStatus('queued');
      setErrorMessage(null);
      setJobData(null);

      try {
        const res = await fetch('/api/seo/jobs/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_id: clientId,
            job_type: params.jobType,
            agent_type: params.agentType,
            priority: params.priority || 'medium',
            payload: params.payload || {},
            deduplicate: params.deduplicate ?? true,
          }),
        });

        const json = await res.json().catch(() => null);

        if (!res.ok || !json?.ok || !json?.job_id) {
          const err = json?.error?.message || 'Failed to start background job.';
          setStatus('failed');
          setErrorMessage(err);
          return null;
        }

        setJobId(json.job_id);
        setStatus(json.status || 'queued');
        return { jobId: json.job_id };
      } catch {
        setStatus('failed');
        setErrorMessage('Network error while dispatching background job.');
        return null;
      }
    },
    [clientId]
  );

  // Check for an existing active job (Browser Refresh Recovery)
  const checkActiveJob = React.useCallback(
    async (jobType: string, entityKey?: string, entityValue?: string): Promise<string | null> => {
      if (!clientId) return null;

      try {
        let url = `/api/seo/jobs/active?client_id=${encodeURIComponent(clientId)}&job_type=${encodeURIComponent(jobType)}`;
        if (entityKey && entityValue) {
          url += `&entity_key=${encodeURIComponent(entityKey)}&entity_value=${encodeURIComponent(entityValue)}`;
        }

        const res = await fetch(url);
        const json = await res.json().catch(() => null);

        if (res.ok && json?.ok && json?.data?.id) {
          const activeJob = json.data;
          setJobId(activeJob.id);
          setStatus(activeJob.status || 'queued');
          setJobData(activeJob);
          return activeJob.id;
        }
        return null;
      } catch {
        return null;
      }
    },
    [clientId]
  );

  const resetJob = React.useCallback(() => {
    setJobId(null);
    setStatus('idle');
    setJobData(null);
    setErrorMessage(null);
  }, []);

  return {
    jobId,
    status,
    jobData,
    errorMessage,
    startJob,
    checkActiveJob,
    resetJob,
  };
}
