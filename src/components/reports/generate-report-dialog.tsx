'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Check, Circle, Loader2, CheckCircle2, FileText, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Radio } from '@/components/ui/radio';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { REPORT_SECTIONS, type ReportSectionKey } from '@/data/mock-reports';
import { useActiveClient } from '@/contexts/client-context';

interface GenerateReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerated?: (reportTitle: string) => void;
  onReportCreated?: (reportId: string) => void;
}

type ReportTypeOption = 'Weekly' | 'Monthly' | 'Custom';
type ComparisonPeriod = 'previous-period' | 'previous-month' | 'previous-week' | 'none';
type GeneratePhase = 'form' | 'generating' | 'success' | 'error';

const GENERATE_STEPS = [
  'Dispatched to SEO-14 Engine',
  'Auditing Rankings & Performance',
  'Analyzing Products & Competitors',
  'Compiling Structured Report',
  'Persisting Report to Database',
];

function getMonthRange(monthStr: string): { start: string; end: string } {
  const [yearStr, monthNumStr] = monthStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthNumStr, 10);
  const lastDay = new Date(year, month, 0).getDate();
  return {
    start: `${monthStr}-01`,
    end: `${monthStr}-${String(lastDay).padStart(2, '0')}`,
  };
}

function getWeekRange(weekStr: string): { start: string; end: string } {
  const [yearStr, wNumStr] = weekStr.split('-W');
  const year = parseInt(yearStr, 10);
  const week = parseInt(wNumStr, 10);
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dayOfWeek = simple.getDay();
  const isoMonday = new Date(simple);
  if (dayOfWeek <= 4) {
    isoMonday.setDate(simple.getDate() - simple.getDay() + 1);
  } else {
    isoMonday.setDate(simple.getDate() + 8 - simple.getDay());
  }
  const isoSunday = new Date(isoMonday);
  isoSunday.setDate(isoMonday.getDate() + 6);
  return {
    start: isoMonday.toISOString().split('T')[0],
    end: isoSunday.toISOString().split('T')[0],
  };
}

export function GenerateReportDialog({
  open,
  onOpenChange,
  onGenerated,
  onReportCreated,
}: GenerateReportDialogProps) {
  const router = useRouter();
  const { activeClient } = useActiveClient();

  const [phase, setPhase] = React.useState<GeneratePhase>('form');
  const [reportType, setReportType] = React.useState<ReportTypeOption>('Monthly');
  const [reportName, setReportName] = React.useState('September 2026 SEO Report');
  const [selectedMonth, setSelectedMonth] = React.useState('2026-09');
  const [selectedWeek, setSelectedWeek] = React.useState('2026-W40');
  const [customStart, setCustomStart] = React.useState('2026-09-01');
  const [customEnd, setCustomEnd] = React.useState('2026-09-30');
  const [selectedSections, setSelectedSections] = React.useState<Set<string>>(
    () => new Set(REPORT_SECTIONS)
  );
  const [comparison, setComparison] = React.useState<ComparisonPeriod>('previous-period');
  const [includeLogo, setIncludeLogo] = React.useState(true);
  const [includeFooter, setIncludeFooter] = React.useState(true);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [createdReportId, setCreatedReportId] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const stepTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-fill report name when type changes
  React.useEffect(() => {
    if (reportType === 'Monthly') {
      const d = new Date(selectedMonth + '-01');
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      setReportName(`${months[d.getMonth()]} ${d.getFullYear()} SEO Report`);
    } else if (reportType === 'Weekly') {
      const weekNum = selectedWeek.split('-W')[1];
      setReportName(`Week ${weekNum} SEO Report`);
    } else {
      setReportName(`SEO Report (${customStart} to ${customEnd})`);
    }
  }, [reportType, selectedMonth, selectedWeek, customStart, customEnd]);

  const handleSelectAll = () => {
    setSelectedSections(new Set(REPORT_SECTIONS));
  };

  const handleClearAll = () => {
    setSelectedSections(new Set(['Executive Summary']));
  };

  const handleToggleSection = (section: ReportSectionKey) => {
    setSelectedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) {
        if (next.size > 1) next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const handleGenerate = async () => {
    if (isSubmitting || !activeClient?.id) return;

    // Validate period
    let period_start = '';
    let period_end = '';
    if (reportType === 'Monthly') {
      const range = getMonthRange(selectedMonth);
      period_start = range.start;
      period_end = range.end;
    } else if (reportType === 'Weekly') {
      const range = getWeekRange(selectedWeek);
      period_start = range.start;
      period_end = range.end;
    } else {
      if (customStart > customEnd) {
        setErrorMessage('Start date cannot be after end date.');
        return;
      }
      period_start = customStart;
      period_end = customEnd;
    }

    setIsSubmitting(true);
    setPhase('generating');
    setCurrentStep(0);
    setErrorMessage(null);

    // Progress visualizer while server request executes
    let step = 0;
    stepTimerRef.current = setInterval(() => {
      step++;
      if (step < GENERATE_STEPS.length - 1) {
        setCurrentStep(step);
      }
    }, 1500);

    try {
      const res = await fetch('/api/seo/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          report_type: reportType.toLowerCase(),
          period_start,
          period_end,
          report_action: 'generate_report',
        }),
      });

      if (stepTimerRef.current) clearInterval(stepTimerRef.current);

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || 'Failed to generate report from SEO-14 Engine.');
      }

      const resJson = await res.json();
      const resolvedId = resJson?.data?.report_id || resJson?.data?.id || null;

      setCurrentStep(GENERATE_STEPS.length - 1);
      setCreatedReportId(resolvedId);
      setPhase('success');

      if (resolvedId && onReportCreated) {
        onReportCreated(resolvedId);
      }
    } catch (err: unknown) {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
      const msg = err instanceof Error ? err.message : 'Report generation encountered an error.';
      setErrorMessage(msg);
      setPhase('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    setPhase('form');
    setCurrentStep(0);
    setErrorMessage(null);
    setIsSubmitting(false);
    onOpenChange(false);
  };

  const handleViewReport = () => {
    if (createdReportId) {
      handleClose();
      router.push(`/reports/${createdReportId}`);
    } else {
      if (onGenerated) onGenerated(reportName);
      handleClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        title="Generate SEO Report"
        className="max-w-xl max-h-[85vh] overflow-y-auto"
      >
        {phase === 'form' && (
          <>
            <DialogHeader>
              <DialogTitle>Generate SEO Report</DialogTitle>
              <DialogDescription>
                Configure parameters to trigger the SEO-14 Reporting specialist workflow.
              </DialogDescription>
            </DialogHeader>

            {errorMessage && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-5 py-2">
              {/* Report Type */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Report Type
                </label>
                <div className="flex items-center gap-4">
                  {(['Weekly', 'Monthly', 'Custom'] as ReportTypeOption[]).map((t) => (
                    <Radio
                      key={t}
                      label={t}
                      name="reportType"
                      checked={reportType === t}
                      onChange={() => setReportType(t)}
                    />
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {reportType === 'Weekly' ? 'Week' : reportType === 'Monthly' ? 'Month' : 'Date Range'}
                </label>
                {reportType === 'Monthly' && (
                  <Input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="font-mono text-xs max-w-[200px]"
                  />
                )}
                {reportType === 'Weekly' && (
                  <Input
                    type="week"
                    value={selectedWeek}
                    onChange={(e) => setSelectedWeek(e.target.value)}
                    className="font-mono text-xs max-w-[200px]"
                  />
                )}
                {reportType === 'Custom' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] text-slate-500">Start Date</span>
                      <Input
                        type="date"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        className="font-mono text-xs mt-1"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500">End Date</span>
                      <Input
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="font-mono text-xs mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Report Name */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Report Title
                </label>
                <Input
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  className="text-xs"
                  placeholder="e.g. September 2026 SEO Report"
                />
              </div>

              {/* Sections */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Included Audit Sections ({selectedSections.size}/{REPORT_SECTIONS.length})
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="text-[10px] text-blue-600 hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-[10px] text-slate-400 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {REPORT_SECTIONS.map((section) => (
                    <Checkbox
                      key={section}
                      label={section}
                      checked={selectedSections.has(section)}
                      onChange={() => handleToggleSection(section)}
                    />
                  ))}
                </div>
              </div>

              {/* Comparison Period */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Comparison Period
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: 'previous-period', label: 'Previous Period' },
                    { value: 'previous-month', label: 'Previous Month' },
                    { value: 'previous-week', label: 'Previous Week' },
                    { value: 'none', label: 'None' },
                  ] as { value: ComparisonPeriod; label: string }[]).map((opt) => (
                    <Radio
                      key={opt.value}
                      label={opt.label}
                      name="comparison"
                      checked={comparison === opt.value}
                      onChange={() => setComparison(opt.value)}
                    />
                  ))}
                </div>
              </div>

              {/* Branding */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Export Settings
                </label>
                <div className="flex items-center gap-4">
                  <Checkbox
                    label={`Include ${activeClient?.name || 'Client'} Branding`}
                    checked={includeLogo}
                    onChange={() => setIncludeLogo(!includeLogo)}
                  />
                  <Checkbox
                    label="Include BrandSure Summary Header"
                    checked={includeFooter}
                    onChange={() => setIncludeFooter(!includeFooter)}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={handleClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={handleGenerate}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Starting Generation...' : 'Generate Report'}
              </Button>
            </DialogFooter>
          </>
        )}

        {phase === 'generating' && (
          <div className="py-6 text-center space-y-6">
            <Loader2 className="mx-auto h-8 w-8 text-blue-600 animate-spin" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Generating SEO Report via SEO-14 Engine
              </p>
              <p className="text-xs text-slate-500 mt-1">{reportName}</p>
            </div>
            <div className="space-y-2 text-left max-w-xs mx-auto">
              {GENERATE_STEPS.map((step, idx) => (
                <div key={step} className="flex items-center gap-2 text-xs">
                  {idx < currentStep ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : idx === currentStep ? (
                    <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600" />
                  )}
                  <span
                    className={cn(
                      idx < currentStep
                        ? 'text-slate-600 dark:text-slate-400'
                        : idx === currentStep
                        ? 'text-slate-900 dark:text-white font-medium'
                        : 'text-slate-400 dark:text-slate-500'
                    )}
                  >
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === 'success' && (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Report Ready
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {reportName}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Successfully persisted in database.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={handleClose}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={handleViewReport}>
                View Report
              </Button>
            </div>
          </div>
        )}

        {phase === 'error' && (
          <div className="py-6 text-center space-y-4">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Report Generation Failed
              </p>
              <p className="text-xs text-rose-500/90 dark:text-rose-400 mt-1 max-w-sm mx-auto">
                {errorMessage || 'The SEO-14 specialist workflow encountered an unexpected issue.'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Your existing historical reports remain intact and safe.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={handleClose}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={() => setPhase('form')}>
                Try Again
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
