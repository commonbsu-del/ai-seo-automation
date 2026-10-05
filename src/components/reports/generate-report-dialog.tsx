'use client';

import * as React from 'react';
import { Check, Circle, Loader2, CheckCircle2, FileText, X } from 'lucide-react';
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

interface GenerateReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerated: (reportTitle: string) => void;
}

type ReportTypeOption = 'Weekly' | 'Monthly' | 'Custom';
type ComparisonPeriod = 'previous-period' | 'previous-month' | 'previous-week' | 'none';
type GeneratePhase = 'form' | 'generating' | 'success';

const GENERATE_STEPS = [
  'Collecting performance data',
  'Ranking summary',
  'Product SEO',
  'Competitor summary',
  'Recommendations',
];

export function GenerateReportDialog({
  open,
  onOpenChange,
  onGenerated,
}: GenerateReportDialogProps) {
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
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-fill report name when type changes
  React.useEffect(() => {
    if (reportType === 'Monthly') {
      const d = new Date(selectedMonth + '-01');
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      setReportName(`${months[d.getMonth()]} ${d.getFullYear()} SEO Report`);
    } else if (reportType === 'Weekly') {
      const weekNum = selectedWeek.split('-W')[1];
      setReportName(`Week ${weekNum} SEO Report`);
    }
  }, [reportType, selectedMonth, selectedWeek]);

  const handleSelectAll = () => {
    setSelectedSections(new Set(REPORT_SECTIONS));
  };

  const handleClearAll = () => {
    // Keep at least one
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

  const handleGenerate = () => {
    setPhase('generating');
    setCurrentStep(0);

    // Simulate generation steps
    let step = 0;
    const advanceStep = () => {
      step++;
      if (step < GENERATE_STEPS.length) {
        setCurrentStep(step);
        timerRef.current = setTimeout(advanceStep, 800 + Math.random() * 600);
      } else {
        setPhase('success');
      }
    };
    timerRef.current = setTimeout(advanceStep, 1000);
  };

  const handleClose = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPhase('form');
    setCurrentStep(0);
    onOpenChange(false);
  };

  const handleViewReport = () => {
    onGenerated(reportName);
    handleClose();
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
                Configure and generate a new performance report.
              </DialogDescription>
            </DialogHeader>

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
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500">End Date</span>
                      <Input
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Report Name */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Report Name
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
                    Sections ({selectedSections.size}/{REPORT_SECTIONS.length})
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
                  Branding
                </label>
                <div className="flex items-center gap-4">
                  <Checkbox
                    label="Include Wexley logo"
                    checked={includeLogo}
                    onChange={() => setIncludeLogo(!includeLogo)}
                  />
                  <Checkbox
                    label="Include BrandSure footer"
                    checked={includeFooter}
                    onChange={() => setIncludeFooter(!includeFooter)}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" size="sm" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={handleGenerate}
              >
                Generate Report
              </Button>
            </DialogFooter>
          </>
        )}

        {phase === 'generating' && (
          <div className="py-6 text-center space-y-6">
            <Loader2 className="mx-auto h-8 w-8 text-blue-600 animate-spin" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Generating SEO Report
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
                Report ready
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {reportName}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Generated successfully.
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
      </DialogContent>
    </Dialog>
  );
}
