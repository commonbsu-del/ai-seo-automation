'use client';

import * as React from 'react';
import { X, RefreshCw, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export interface RefreshCompetitorSheetProps {
  open: boolean;
  competitorName: string;
  onClose: () => void;
  onRefreshComplete?: () => void;
}

type RefreshScope = 'full' | 'rankings' | 'gaps' | 'website';

interface ChecklistStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed';
}

const INITIAL_STEPS: ChecklistStep[] = [
  { id: 'rankings', label: 'Ranking keywords & SERP positions', status: 'pending' },
  { id: 'gaps', label: 'Keyword gaps vs Wexley', status: 'pending' },
  { id: 'website', label: 'Website changes & sitemap diffs', status: 'pending' },
  { id: 'summary', label: 'Intelligence summary & threats calculation', status: 'pending' },
];

export function RefreshCompetitorSheet({
  open,
  competitorName,
  onClose,
  onRefreshComplete,
}: RefreshCompetitorSheetProps) {
  const { showToast } = useToast();
  const [scope, setScope] = React.useState<RefreshScope>('full');
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [steps, setSteps] = React.useState<ChecklistStep[]>(INITIAL_STEPS);
  const stepRef = React.useRef(0);

  const resetState = React.useCallback(() => {
    setIsRefreshing(false);
    stepRef.current = 0;
    setSteps(INITIAL_STEPS);
  }, []);

  const handleClose = React.useCallback(() => {
    if (isRefreshing) return;
    resetState();
    onClose();
  }, [isRefreshing, resetState, onClose]);

  // Escape listener
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open && !isRefreshing) {
        handleClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isRefreshing, handleClose]);

  // Simulate progress steps
  React.useEffect(() => {
    if (!isRefreshing) return;

    const timer = setInterval(() => {
      stepRef.current += 1;
      const next = stepRef.current;

      if (next > INITIAL_STEPS.length) {
        clearInterval(timer);
        setIsRefreshing(false);
        showToast({
          title: 'Analysis Refreshed',
          description: `Updated SERP data and change detection for ${competitorName}.`,
          type: 'success',
        });
        onRefreshComplete?.();
        resetState();
        onClose();
        return;
      }

      setSteps((current) =>
        current.map((s, idx) => {
          if (idx < next - 1) return { ...s, status: 'completed' };
          if (idx === next - 1) return { ...s, status: 'running' };
          return { ...s, status: 'pending' };
        })
      );
    }, 600);

    return () => clearInterval(timer);
  }, [isRefreshing, competitorName, onRefreshComplete, resetState, onClose, showToast]);

  const handleStart = () => {
    setIsRefreshing(true);
    stepRef.current = 1;
    setSteps([
      { id: 'rankings', label: 'Ranking keywords & SERP positions', status: 'running' },
      { id: 'gaps', label: 'Keyword gaps vs Wexley', status: 'pending' },
      { id: 'website', label: 'Website changes & sitemap diffs', status: 'pending' },
      { id: 'summary', label: 'Intelligence summary & threats calculation', status: 'pending' },
    ]);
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
        {!isRefreshing && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {!isRefreshing ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                <RefreshCw className="h-4 w-4" />
              </div>
              <div>
                <h3 id="refresh-sheet-title" className="text-base font-semibold text-slate-900 dark:text-white">
                  Refresh Analysis
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update intelligence data for {competitorName}.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Analysis Scope
              </label>
              <div className="space-y-1.5">
                {[
                  { id: 'full', label: 'Full Analysis', desc: 'Rankings, keyword gaps, and website changes' },
                  { id: 'rankings', label: 'Rankings Only', desc: 'Poll latest SERP positions across tracking list' },
                  { id: 'gaps', label: 'Keyword Gaps Only', desc: 'Re-compare competitor catalog against Wexley URLs' },
                  { id: 'website', label: 'Website Changes Only', desc: 'Crawl sitemap indexes and check content diffs' },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition-all ${
                      scope === item.id
                        ? 'border-blue-500/50 bg-blue-50/50 dark:border-blue-500/50 dark:bg-blue-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="refresh-scope"
                      checked={scope === item.id}
                      onChange={() => setScope(item.id as RefreshScope)}
                      className="mt-0.5 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-slate-900 dark:text-slate-200">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={handleClose} className="text-xs cursor-pointer">
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleStart}
                className="text-xs gap-1.5 font-medium cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-2 space-y-4">
            <div className="text-center space-y-1">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10 text-blue-500 mb-1 animate-spin">
                <Loader2 className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Refreshing {competitorName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Executing intelligence checks...
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2 dark:border-slate-800 dark:bg-slate-950/60 text-xs">
              {steps.map((s) => (
                <div key={s.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {s.status === 'completed' && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                    {s.status === 'running' && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping" />
                      </span>
                    )}
                    {s.status === 'pending' && (
                      <span className="flex h-3.5 w-3.5 items-center justify-center text-slate-400">
                        ○
                      </span>
                    )}
                    <span
                      className={`text-xs ${
                        s.status === 'completed'
                          ? 'text-slate-700 dark:text-slate-300 font-medium'
                          : s.status === 'running'
                          ? 'text-blue-600 dark:text-blue-400 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {s.status === 'completed' && 'Done'}
                    {s.status === 'running' && 'Checking...'}
                    {s.status === 'pending' && 'Queued'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
