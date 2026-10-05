'use client';

import * as React from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Loader2,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export interface ProductAuditSheetProps {
  open: boolean;
  onClose: () => void;
  onAuditComplete?: () => void;
  totalProductsCount?: number;
}

type AuditStep = 'config' | 'running' | 'success';

interface ChecklistItem {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed';
}

const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: 'metadata', label: 'Product metadata & OpenGraph', status: 'pending' },
  { id: 'visibility', label: 'Search visibility & SERP positions', status: 'pending' },
  { id: 'images', label: 'Images & ALT text attributes', status: 'pending' },
  { id: 'internal_links', label: 'Internal linking & PageRank flow', status: 'pending' },
  { id: 'recommendations', label: 'Technical schema & recommendations', status: 'pending' },
];

export function ProductAuditSheet({
  open,
  onClose,
  onAuditComplete,
  totalProductsCount = 46,
}: ProductAuditSheetProps) {
  const { showToast } = useToast();
  const [step, setStep] = React.useState<AuditStep>('config');
  const [scope, setScope] = React.useState<'all' | 'selected' | 'current'>('all');
  const [auditType, setAuditType] = React.useState<'standard' | 'live'>('standard');
  const [checklist, setChecklist] = React.useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [progressIndex, setProgressIndex] = React.useState<number>(0);

  const handleClose = React.useCallback(() => {
    setStep('config');
    setProgressIndex(0);
    setChecklist(INITIAL_CHECKLIST);
    onClose();
  }, [onClose]);

  // Close on Escape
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

  // Simulate execution checklist steps
  React.useEffect(() => {
    if (step !== 'running') return;

    const interval = setInterval(() => {
      setProgressIndex((prev) => {
        const next = prev + 1;
        if (next > INITIAL_CHECKLIST.length) {
          clearInterval(interval);
          setStep('success');
          return prev;
        }

        setChecklist((currentList) =>
          currentList.map((item, idx) => {
            if (idx < next - 1) return { ...item, status: 'completed' };
            if (idx === next - 1) return { ...item, status: 'running' };
            return { ...item, status: 'pending' };
          })
        );

        return next;
      });
    }, 700);

    return () => clearInterval(interval);
  }, [step]);

  const handleStartAudit = () => {
    setStep('running');
    setProgressIndex(1);
    setChecklist([
      { id: 'metadata', label: 'Product metadata & OpenGraph', status: 'running' },
      { id: 'visibility', label: 'Search visibility & SERP positions', status: 'pending' },
      { id: 'images', label: 'Images & ALT text attributes', status: 'pending' },
      { id: 'internal_links', label: 'Internal linking & PageRank flow', status: 'pending' },
      { id: 'recommendations', label: 'Technical schema & recommendations', status: 'pending' },
    ]);
  };

  const handleFinish = () => {
    onAuditComplete?.();
    showToast({
      title: 'Product SEO Audit Complete',
      description: `Audited ${totalProductsCount} products. Last audit: Just now.`,
      type: 'success',
    });
    handleClose();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-sheet-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={() => {
          if (step !== 'running') handleClose();
        }}
      />

      {/* Dialog card */}
      <div className="relative w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        
        {step !== 'running' && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-md p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* STEP 1: CONFIGURATION */}
        {step === 'config' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h3 id="audit-sheet-title" className="text-base font-semibold text-slate-100">
                  Run Product SEO Audit
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Scan product catalog metadata, search positions, structured data, and on-page optimization.
              </p>
            </div>

            {/* Audit Scope Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Audit Scope</label>
              <div className="space-y-1.5">
                {[
                  { id: 'all', label: `All Products (${totalProductsCount})`, desc: 'Full catalog health check & schema crawl' },
                  { id: 'current', label: 'Current Filtered Products', desc: 'Scan only products matching active filter criteria' },
                  { id: 'selected', label: 'Selected Products', desc: 'Audit manually checked rows in table' },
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
                      name="audit-scope"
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

            {/* Audit Type Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Audit Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'standard', label: 'Standard Audit', desc: 'Fast cached crawl & rules' },
                  { id: 'live', label: 'Live Refresh', desc: 'Live HTML & SERP re-check' },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`flex flex-col rounded-lg border p-2.5 cursor-pointer transition-all ${
                      auditType === item.id
                        ? 'border-blue-500/50 bg-blue-950/20'
                        : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="audit-type"
                        checked={auditType === item.id}
                        onChange={() => setAuditType(item.id as typeof auditType)}
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <span className="text-xs font-medium text-slate-200">{item.label}</span>
                    </div>
                    <span className="mt-1 text-[11px] text-slate-500 pl-5">{item.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <Button variant="ghost" size="sm" onClick={handleClose} className="text-xs">
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleStartAudit}
                className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Run Audit
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: RUNNING PROGRESS */}
        {step === 'running' && (
          <div className="py-2 space-y-5">
            <div className="text-center space-y-1">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 mb-1 animate-spin">
                <Loader2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-100">
                Running Product SEO Audit
              </h3>
              <p className="text-xs text-slate-400">
                Checking {totalProductsCount} product pages for Wexley...
              </p>
            </div>

            {/* Checklist items */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
              {checklist.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    {item.status === 'completed' && (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                    {item.status === 'running' && (
                      <span className="flex h-4 w-4 items-center justify-center">
                        <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
                      </span>
                    )}
                    {item.status === 'pending' && (
                      <span className="flex h-4 w-4 items-center justify-center text-slate-600">
                        ○
                      </span>
                    )}

                    <span
                      className={`text-xs ${
                        item.status === 'completed'
                          ? 'text-slate-300 font-medium'
                          : item.status === 'running'
                          ? 'text-blue-300 font-semibold'
                          : 'text-slate-500'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-slate-500">
                    {item.status === 'completed' && 'Done'}
                    {item.status === 'running' && 'Checking...'}
                    {item.status === 'pending' && 'Queued'}
                  </span>
                </div>
              ))}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-blue-500 transition-all duration-500 ease-out"
                style={{
                  width: `${Math.min(100, (progressIndex / INITIAL_CHECKLIST.length) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* STEP 3: AUDIT SUCCESS SUMMARY */}
        {step === 'success' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Audit Complete
                </h3>
                <p className="text-xs text-slate-400">
                  {totalProductsCount} products checked &bull; Just now
                </p>
              </div>
            </div>

            {/* Metric Summary Grid */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2.5">
                <span className="text-[11px] font-medium text-emerald-400">Healthy</span>
                <p className="font-mono text-lg font-bold text-emerald-300 mt-0.5">28</p>
              </div>

              <div className="rounded-lg border border-amber-500/20 bg-amber-950/20 p-2.5">
                <span className="text-[11px] font-medium text-amber-400">Need Attention</span>
                <p className="font-mono text-lg font-bold text-amber-300 mt-0.5">15</p>
              </div>

              <div className="rounded-lg border border-rose-500/20 bg-rose-950/20 p-2.5">
                <span className="text-[11px] font-medium text-rose-400">Critical</span>
                <p className="font-mono text-lg font-bold text-rose-300 mt-0.5">3</p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-medium">Total Issues Logged:</span>
                <span className="font-mono text-amber-400 font-semibold">12 new issues</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                ALT text omissions, missing Product schema tags, and thin descriptions were detected and categorized for remediation.
              </p>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-800">
              <Button
                size="sm"
                onClick={handleFinish}
                className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4"
              >
                View Results
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
