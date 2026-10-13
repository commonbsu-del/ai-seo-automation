'use client';

import * as React from 'react';
import { X, RefreshCw, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useActiveClient } from '@/contexts/client-context';
import type { CompetitorItem } from '@/data/mock-competitors';
import { normalizeDomain } from '@/lib/data/shared';

import { useJobPoller } from '@/hooks/use-job-poller';
import { JobStatusIndicator } from '@/components/jobs/job-status-indicator';

export interface RefreshCompetitorSheetProps {
  open: boolean;
  competitor?: CompetitorItem | null;
  competitorName?: string;
  onClose: () => void;
  onRefreshComplete?: () => void;
}

export function RefreshCompetitorSheet({
  open,
  competitor,
  competitorName,
  onClose,
  onRefreshComplete,
}: RefreshCompetitorSheetProps) {
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const targetName = competitor?.name || competitorName || 'Competitor';
  const targetDomain = competitor?.domain || (competitorName ? normalizeDomain(competitorName) : '');

  // Asynchronous Job Poller with recovery and authoritative reload on completion
  const {
    status: jobStatus,
    jobData,
    errorMessage: jobError,
    startJob,
    checkActiveJob,
    resetJob,
  } = useJobPoller({
    clientId: activeClient?.id,
    pollIntervalMs: 3000,
    onCompleted: () => {
      showToast({
        title: 'Analysis Complete',
        description: `Successfully refreshed competitor intelligence for ${targetName}.`,
        type: 'success',
      });
      // Supabase is authoritative: re-fetch latest persisted data
      onRefreshComplete?.();
    },
    onFailed: (job) => {
      showToast({
        title: 'Analysis Failed',
        description: job.error_message || 'Background execution could not be completed. Existing data preserved.',
        type: 'error',
      });
    },
  });

  const isJobActive = jobStatus === 'queued' || jobStatus === 'running';

  // Check for active job on mount / open (Browser Refresh Recovery)
  React.useEffect(() => {
    if (open && activeClient?.id && targetDomain) {
      checkActiveJob('competitor_refresh', 'competitor_domain', targetDomain);
    }
  }, [open, activeClient?.id, targetDomain, checkActiveJob]);

  const handleClose = React.useCallback(() => {
    if (isJobActive) return;
    resetJob();
    onClose();
  }, [isJobActive, onClose, resetJob]);

  // Escape listener
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open && !isJobActive) {
        handleClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isJobActive, handleClose]);

  const handleStart = async () => {
    if (isJobActive) return; // Prevent duplicate clicks
    if (!activeClient?.id) {
      showToast({
        title: 'Error',
        description: 'No active workspace selected.',
        type: 'error',
      });
      return;
    }

    showToast({
      title: 'Job Queued',
      description: `Dispatched ${targetName} analysis to SEO-91 Agent Queue...`,
      type: 'info',
    });

    await startJob({
      jobType: 'competitor_refresh',
      agentType: 'competitor_intelligence',
      priority: 'medium',
      payload: {
        competitor_domain: targetDomain,
        competitor_name: targetName,
        competitor_type: competitor?.type,
        keyword_limit: 10,
      },
    });
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="refresh-sheet-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95 duration-200">
        {!isJobActive && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
              <RefreshCw className={`h-4 w-4 ${isJobActive ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h3 id="refresh-sheet-title" className="text-base font-semibold text-slate-900 dark:text-white">
                Refresh Competitor Analysis
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Execute asynchronous SEO-13 intelligence scan for {targetName}.
              </p>
            </div>
          </div>

          {/* Job Status Banner */}
          <JobStatusIndicator
            status={jobStatus}
            jobData={jobData}
            errorMessage={jobError}
          />

          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950/40 text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="font-medium">Target Competitor:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{targetName}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="font-medium">Domain:</span>
              <span className="font-mono text-blue-500">{targetDomain || '—'}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="font-medium">Engine / Queue:</span>
              <span>SEO-91 Agent Job Queue → SEO-13</span>
            </div>
          </div>

          <div className="space-y-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Crawl ranking keywords &amp; positions via DataForSEO</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Compute keyword gaps vs your workspace</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Evaluate website modification signals &amp; sitemap diffs</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={isJobActive}
              className="text-xs cursor-pointer"
            >
              {jobStatus === 'completed' ? 'Close' : 'Cancel'}
            </Button>
            <Button
              size="sm"
              onClick={handleStart}
              disabled={isJobActive}
              className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white cursor-pointer disabled:opacity-50"
            >
              {isJobActive ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{jobStatus === 'queued' ? 'Queued in SEO-91...' : 'Analyzing...'}</span>
                </>
              ) : jobStatus === 'completed' ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Re-run Analysis</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Start Analysis</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
