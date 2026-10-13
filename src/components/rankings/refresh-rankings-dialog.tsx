'use client';

import * as React from 'react';
import {
  X,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Laptop,
  AlertTriangle,
  Info,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export type RefreshStatus = 'completed' | 'partial' | 'failed' | 'no-data';

export interface RefreshRankingsDialogProps {
  open: boolean;
  onClose: () => void;
  onRefreshComplete?: (status: RefreshStatus) => void;
  clientId?: string;
  clientName?: string;
  totalTrackedCount?: number;
  selectedKeyword?: string;
}

type DialogStep = 'config' | 'running' | 'success' | 'partial' | 'no-data' | 'no-tracked' | 'error';

export function RefreshRankingsDialog({
  open,
  onClose,
  onRefreshComplete,
  clientId,
  clientName = 'Wexley',
  totalTrackedCount = 124,
  selectedKeyword,
}: RefreshRankingsDialogProps) {
  const { showToast } = useToast();
  const [step, setStep] = React.useState<DialogStep>('config');
  const [scope, setScope] = React.useState<'all' | 'selected' | 'current'>('all');
  const [location] = React.useState('Bangalore, Karnataka, IN');
  const [device] = React.useState<'desktop' | 'mobile'>('desktop');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleClose = React.useCallback(() => {
    if (isSubmitting) return; // Prevent closing while in-flight
    setStep('config');
    setErrorMessage(null);
    onClose();
  }, [isSubmitting, onClose]);

  // Close on Escape key
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        if (!isSubmitting) {
          handleClose();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSubmitting, handleClose]);

  const handleStartRefresh = async () => {
    if (isSubmitting) return; // Duplicate protection
    if (!clientId) {
      setErrorMessage('No active client selected.');
      setStep('error');
      return;
    }

    setIsSubmitting(true);
    setStep('running');
    setErrorMessage(null);

    const payload: { client_id: string; keyword?: string } = {
      client_id: clientId,
    };

    if (scope === 'selected' && selectedKeyword) {
      payload.keyword = selectedKeyword;
    }

    try {
      const res = await fetch('/api/seo/rankings/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.ok) {
        const backendStatus = json?.data?.status;
        if (backendStatus === 'no-data') {
          setStep('no-data');
          onRefreshComplete?.('no-data');
        } else {
          setStep('error');
          setErrorMessage(
            'Ranking refresh could not be completed right now. Existing ranking history remains available.'
          );
          onRefreshComplete?.('failed');
        }
        return;
      }

      const responseOutcome = json?.data?.outcome;
      const responseStatus = json?.data?.status;

      if (responseOutcome === 'no_tracked_keywords') {
        setStep('no-tracked');
        onRefreshComplete?.('no-data');
      } else if (responseStatus === 'partial') {
        setStep('partial');
        onRefreshComplete?.('partial');
      } else if (responseStatus === 'no-data') {
        setStep('no-data');
        onRefreshComplete?.('no-data');
      } else {
        setStep('success');
        onRefreshComplete?.('completed');
      }
    } catch {
      setStep('error');
      setErrorMessage(
        'Ranking refresh could not be completed right now. Existing ranking history remains available.'
      );
      onRefreshComplete?.('failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = () => {
    showToast({
      title: 'Rankings Refreshed',
      description: `SERP positions updated for ${clientName}. Last checked: Just now.`,
      type: 'success',
    });
    handleClose();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="refresh-rankings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={() => {
          if (!isSubmitting) handleClose();
        }}
      />

      {/* Dialog box */}
      <div className="relative w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Close button */}
        {!isSubmitting && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* STEP 1: CONFIG */}
        {step === 'config' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                  <RefreshCw className="h-4 w-4" />
                </div>
                <h3 id="refresh-rankings-title" className="text-base font-semibold text-slate-100">
                  Refresh Rankings
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Trigger on-demand SERP check across target search locations for {clientName}.
              </p>
            </div>

            {/* Scope Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Tracking Scope</label>
              <div className="space-y-1.5">
                {[
                  {
                    id: 'all',
                    label: `All Tracked Keywords (${totalTrackedCount})`,
                    desc: 'Full portfolio rank refresh',
                  },
                  {
                    id: 'current',
                    label: 'Current Filtered View',
                    desc: 'Refresh keywords in active view',
                  },
                  ...(selectedKeyword
                    ? [
                        {
                          id: 'selected',
                          label: `Selected Keyword: "${selectedKeyword}"`,
                          desc: 'Refresh single keyword position only',
                        },
                      ]
                    : []),
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition-all ${
                      scope === item.id
                        ? 'border-blue-500/50 bg-blue-950/20'
                        : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="refresh-scope"
                      checked={scope === item.id}
                      onChange={() => setScope(item.id as typeof scope)}
                      className="mt-0.5 text-blue-500 focus:ring-blue-500"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-slate-200">{item.label}</span>
                      <span className="text-[11px] text-slate-500">{item.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Target Location & Device Preview */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2.5">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 mb-0.5">
                  <MapPin className="h-3 w-3 text-slate-400" /> Location
                </span>
                <span className="font-medium text-slate-300">{location}</span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2.5">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 mb-0.5">
                  <Laptop className="h-3 w-3 text-slate-400" /> Device
                </span>
                <span className="font-medium text-slate-300 capitalize">{device} Google SERP</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <Button variant="ghost" size="sm" onClick={handleClose} className="text-xs">
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleStartRefresh}
                disabled={isSubmitting}
                className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh Rankings
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: RUNNING PROGRESS */}
        {step === 'running' && (
          <div className="py-6 space-y-4 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 animate-spin mx-auto">
              <Loader2 className="h-6 w-6" />
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Refreshing rankings…
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Executing rank check for {clientName}. Live SERP positions will be updated upon completion.
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-2 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                Checking Google SERP rankings...
              </span>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS SUMMARY (completed) */}
        {step === 'success' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Rankings Refreshed
                </h3>
                <p className="text-xs text-slate-400">
                  SERP positions checked &bull; Just now
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              All keyword positions, snapshots, and distribution metrics have been refreshed from Supabase.
            </p>

            <div className="flex items-center justify-end pt-2 border-t border-slate-800">
              <Button
                size="sm"
                onClick={handleFinish}
                className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4"
              >
                Done
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: PARTIAL RESULTS (partial) */}
        {step === 'partial' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Partial Rankings Updated
                </h3>
                <p className="text-xs text-slate-400">
                  Partial check completed &bull; Stored snapshots updated
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Some ranking queries completed and have been persisted to the database. Stored history has been reloaded.
            </p>

            <div className="flex items-center justify-end pt-2 border-t border-slate-800">
              <Button
                size="sm"
                onClick={handleClose}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4"
              >
                Close
              </Button>
            </div>
          </div>
        )}

        {/* STEP 5: NO DATA (no-data) */}
        {step === 'no-data' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  No New SERP Data
                </h3>
                <p className="text-xs text-slate-400">
                  No new snapshot changes were returned
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              No new rankings were detected for the requested scope. All previously stored rankings and historical snapshots remain active.
            </p>

            <div className="flex items-center justify-end pt-2 border-t border-slate-800">
              <Button
                size="sm"
                onClick={handleClose}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4"
              >
                Close
              </Button>
            </div>
          </div>
        )}

        {/* STEP: NO TRACKED KEYWORDS (no-tracked) */}
        {step === 'no-tracked' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  No Tracked Keywords
                </h3>
                <p className="text-xs text-slate-400">
                  Tracking configuration required
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 space-y-1.5">
              <p className="text-xs font-semibold text-slate-200">
                No tracked keywords to refresh.
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Track keywords first, then run Refresh Rankings.
              </p>
            </div>

            <p className="text-[11px] text-slate-400">
              Rank checks only run on keywords marked for active rank tracking.
            </p>

            <div className="flex items-center justify-end pt-2 border-t border-slate-800">
              <Button
                size="sm"
                onClick={handleClose}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4"
              >
                Close
              </Button>
            </div>
          </div>
        )}

        {/* STEP 6: ERROR / SAFE FAILURE (failed) */}
        {step === 'error' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Refresh Notice
                </h3>
                <p className="text-xs text-slate-400">
                  SERP check could not be completed
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 leading-relaxed">
              {errorMessage ||
                'Ranking refresh could not be completed right now. Existing ranking history remains available.'}
            </div>

            <p className="text-[11px] text-slate-400">
              Existing rankings and trend charts are fully preserved and viewable.
            </p>

            <div className="flex items-center justify-end pt-2 border-t border-slate-800">
              <Button
                size="sm"
                onClick={handleClose}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
