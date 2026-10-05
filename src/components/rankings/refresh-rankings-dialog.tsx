'use client';

import * as React from 'react';
import {
  X,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Laptop,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  AlertOctagon,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export interface RefreshRankingsDialogProps {
  open: boolean;
  onClose: () => void;
  onRefreshComplete?: () => void;
  totalTrackedCount?: number;
}

type RefreshStep = 'config' | 'running' | 'success';

export function RefreshRankingsDialog({
  open,
  onClose,
  onRefreshComplete,
  totalTrackedCount = 124,
}: RefreshRankingsDialogProps) {
  const { showToast } = useToast();
  const [step, setStep] = React.useState<RefreshStep>('config');
  const [scope, setScope] = React.useState<'all' | 'selected' | 'current'>('all');
  const [location] = React.useState('Bangalore, Karnataka, IN');
  const [device] = React.useState<'desktop' | 'mobile'>('desktop');
  const [completedCount, setCompletedCount] = React.useState(0);

  const handleClose = React.useCallback(() => {
    setStep('config');
    setCompletedCount(0);
    onClose();
  }, [onClose]);

  // Close on Escape key
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        if (step !== 'running') {
          handleClose();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, step, handleClose]);

  // Handle mock progression when step is running
  React.useEffect(() => {
    if (step !== 'running') return;

    const interval = setInterval(() => {
      setCompletedCount((prev) => {
        const next = prev + Math.floor(Math.random() * 18) + 12;
        if (next >= totalTrackedCount) {
          clearInterval(interval);
          setStep('success');
          return totalTrackedCount;
        }
        return next;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [step, totalTrackedCount]);

  const handleStartRefresh = () => {
    setCompletedCount(0);
    setStep('running');
  };

  const handleFinish = () => {
    onRefreshComplete?.();
    showToast({
      title: 'Rankings Refreshed',
      description: `Successfully checked ${totalTrackedCount} keywords. Last checked: Just now.`,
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
          if (step !== 'running') handleClose();
        }}
      />

      {/* Dialog box */}
      <div className="relative w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Close button */}
        {step !== 'running' && (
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
                Trigger on-demand SERP check across target search locations for Wexley.
              </p>
            </div>

            {/* Scope Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Tracking Scope</label>
              <div className="space-y-1.5">
                {[
                  { id: 'all', label: `All Tracked Keywords (${totalTrackedCount})`, desc: 'Full portfolio rank refresh' },
                  { id: 'current', label: 'Current Filtered View', desc: 'Refresh only keywords in current table' },
                  { id: 'selected', label: 'Selected Keywords', desc: 'Refresh manually selected rows only' },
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
          <div className="py-4 space-y-5 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 animate-spin">
              <Loader2 className="h-6 w-6" />
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Refreshing Rankings...
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Querying Google SERPs for Bangalore desktop results.
              </p>
            </div>

            {/* Progress Counter */}
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Checking {totalTrackedCount} keywords</span>
                <span className="font-mono text-blue-400 font-semibold">
                  {completedCount} / {totalTrackedCount}
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-blue-500 transition-all duration-300 ease-out"
                  style={{ width: `${Math.min(100, Math.round((completedCount / totalTrackedCount) * 100))}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> {completedCount} completed
                </span>
                <span className="flex items-center gap-1.5 text-blue-300 animate-pulse">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" /> Current check running
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS SUMMARY */}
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
                  {totalTrackedCount} keywords checked &bull; Just now
                </p>
              </div>
            </div>

            {/* Movement breakdown tiles */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <ArrowUpRight className="h-4 w-4" />
                  <span className="text-xs font-medium">Improved</span>
                </div>
                <span className="font-mono text-sm font-bold text-emerald-300">8</span>
              </div>

              <div className="rounded-lg border border-rose-500/20 bg-rose-950/20 p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-rose-400">
                  <ArrowDownRight className="h-4 w-4" />
                  <span className="text-xs font-medium">Declined</span>
                </div>
                <span className="font-mono text-sm font-bold text-rose-300">3</span>
              </div>

              <div className="rounded-lg border border-blue-500/20 bg-blue-950/20 p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-blue-400">
                  <PlusCircle className="h-4 w-4" />
                  <span className="text-xs font-medium">New Rankings</span>
                </div>
                <span className="font-mono text-sm font-bold text-blue-300">5</span>
              </div>

              <div className="rounded-lg border border-amber-500/20 bg-amber-950/20 p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-amber-400">
                  <AlertOctagon className="h-4 w-4" />
                  <span className="text-xs font-medium">Dropped Out</span>
                </div>
                <span className="font-mono text-sm font-bold text-amber-300">1</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              All keyword positions, historical trend lines, and distribution buckets have been updated with current SERP snapshots.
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

      </div>
    </div>
  );
}
