'use client';

import * as React from 'react';
import { Clock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { JobStatus, PolledJobData } from '@/hooks/use-job-poller';

export interface JobStatusIndicatorProps {
  status: JobStatus;
  jobData?: PolledJobData | null;
  errorMessage?: string | null;
  className?: string;
  onDismiss?: () => void;
}

export function JobStatusIndicator({
  status,
  jobData,
  errorMessage,
  className,
}: JobStatusIndicatorProps) {
  if (status === 'idle') {
    return null;
  }

  const formatTime = (iso?: string | null) => {
    if (!iso) return null;
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return null;
    }
  };

  const startedTime = formatTime(jobData?.started_at);
  const createdTime = formatTime(jobData?.created_at);
  const completedTime = formatTime(jobData?.completed_at);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors',
        status === 'queued' && 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200',
        status === 'running' && 'border-blue-500/30 bg-blue-500/10 text-blue-900 dark:text-blue-200',
        status === 'completed' && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200',
        status === 'failed' && 'border-red-500/30 bg-red-500/10 text-red-900 dark:text-red-200',
        className
      )}
    >
      {/* Icon & Status Badge */}
      <div className="flex items-center gap-1.5 shrink-0">
        {status === 'queued' && (
          <>
            <Clock className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
            <Badge variant="warning" className="text-[10px]">
              Queued
            </Badge>
          </>
        )}
        {status === 'running' && (
          <>
            <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin" />
            <Badge variant="info" className="text-[10px]">
              Running...
            </Badge>
          </>
        )}
        {status === 'completed' && (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <Badge variant="success" className="text-[10px]">
              Completed
            </Badge>
          </>
        )}
        {status === 'failed' && (
          <>
            <AlertCircle className="h-3.5 w-3.5 text-red-500" />
            <Badge variant="danger" className="text-[10px]">
              Failed
            </Badge>
          </>
        )}
      </div>

      {/* Description & Real Timestamps */}
      <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
        <span className="truncate">
          {status === 'queued' && (
            <span>Job scheduled in queue {createdTime ? `at ${createdTime}` : ''}. Waiting for worker...</span>
          )}
          {status === 'running' && (
            <span>SEO Specialist executing {startedTime ? `(started ${startedTime})` : ''}...</span>
          )}
          {status === 'completed' && (
            <span>Execution finished {completedTime ? `at ${completedTime}` : ''}. Domain data reloaded.</span>
          )}
          {status === 'failed' && (
            <span className="text-red-600 dark:text-red-300 font-medium">
              {errorMessage || 'Background execution could not be completed. Prior data preserved.'}
            </span>
          )}
        </span>

        {jobData?.id && (
          <span className="text-[10px] text-muted-foreground font-mono shrink-0 hidden sm:inline">
            Job #{jobData.id.slice(0, 8)}
          </span>
        )}
      </div>
    </div>
  );
}
