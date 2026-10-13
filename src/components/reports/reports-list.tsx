'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  FileDown,
  Printer,
  Copy,
  Archive,
  Trash2,
  MoreHorizontal,
  RefreshCw,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import type { ReportRecord, ReportStatus } from '@/data/mock-reports';
import { formatReportPeriod, formatReportDate } from '@/data/mock-reports';

interface ReportsListProps {
  reports: ReportRecord[];
  onGenerate?: () => void;
  onRetry?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onArchive?: (id: string) => void;
  onDelete?: (id: string) => void;
  onDownloadPdf?: (id: string) => void;
  onPrint?: (id: string) => void;
}

function StatusIndicator({
  status,
  reportId,
  onRetry,
}: {
  status: ReportStatus;
  reportId: string;
  onRetry?: (id: string) => void;
}) {
  switch (status) {
    case 'Ready':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Ready
        </span>
      );
    case 'Partial':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Partial
        </span>
      );
    case 'Generating':
      return (
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            Generating
          </span>
          <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
            Preparing sections...
          </p>
        </div>
      );
    case 'Failed':
      return (
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-500">
            <AlertCircle className="h-3 w-3" />
            Failed
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRetry(reportId);
              }}
              className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer block mt-0.5 font-medium"
            >
              Retry &rarr;
            </button>
          )}
        </div>
      );
    case 'Archived':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          Archived
        </span>
      );
  }
}

export function ReportsList({
  reports,
  onGenerate,
  onRetry,
  onDuplicate,
  onArchive,
  onDelete,
  onDownloadPdf,
  onPrint,
}: ReportsListProps) {
  const router = useRouter();

  if (reports.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900/40">
        <FileText className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600" />
        <h3 className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
          No reports yet
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Generate your first SEO report to create a client-ready summary.
        </p>
        {onGenerate && (
          <Button
            variant="primary"
            size="sm"
            onClick={onGenerate}
            className="mt-4 text-xs h-8 cursor-pointer"
          >
            Generate Report
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs">
      {/* ── Desktop Report Table ───────────────────────────── */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-xs text-left" role="table">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              <th className="py-2.5 px-3.5">Report</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3">Period</th>
              <th className="py-2.5 px-3">Generated</th>
              <th className="py-2.5 px-3">Sections</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {reports.map((report) => (
              <tr
                key={report.id}
                onClick={() => {
                  if (report.status === 'Ready') {
                    router.push(`/reports/${report.id}`);
                  }
                }}
                className={cn(
                  'transition-colors',
                  report.status === 'Ready'
                    ? 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30 cursor-pointer'
                    : 'hover:bg-slate-50/40 dark:hover:bg-slate-800/20'
                )}
              >
                {/* Report Column (Primary Title + Clean Secondary) */}
                <td className="py-2.5 px-3.5">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[280px]">
                      {report.title}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate max-w-[280px] mt-0.5">
                      {report.type === 'Monthly'
                        ? 'Monthly SEO Performance'
                        : report.type === 'Weekly'
                        ? 'Weekly Tracking Summary'
                        : 'Custom Strategy Audit'}
                    </p>
                  </div>
                </td>

                {/* Type */}
                <td className="py-2.5 px-3">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {report.type}
                  </span>
                </td>

                {/* Period */}
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 text-xs">
                  {formatReportPeriod(report.periodStart, report.periodEnd)}
                </td>

                {/* Generated */}
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 text-xs">
                  {formatReportDate(report.generatedAt)}
                </td>

                {/* Sections */}
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs">
                  {report.sectionCount} sections
                </td>

                {/* Status */}
                <td className="py-2.5 px-3">
                  <StatusIndicator
                    status={report.status}
                    reportId={report.id}
                    onRetry={onRetry}
                  />
                </td>

                {/* Row Actions */}
                <td className="py-2.5 px-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1">
                    {report.status === 'Ready' && (
                      <>
                        <Link href={`/reports/${report.id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs font-medium cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1 text-slate-500" />
                            View
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs font-medium hidden lg:inline-flex cursor-pointer"
                          onClick={() => onDownloadPdf?.(report.id)}
                        >
                          <FileDown className="h-3.5 w-3.5 mr-1 text-slate-500" />
                          PDF
                        </Button>
                      </>
                    )}

                    {report.status === 'Generating' && (
                      <span className="text-[11px] text-slate-400 italic px-2">
                        Processing
                      </span>
                    )}

                    {report.status === 'Failed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs text-rose-500 border-rose-200 dark:border-rose-900 cursor-pointer"
                        onClick={() => onRetry?.(report.id)}
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Retry
                      </Button>
                    )}

                    {/* Actions Menu */}
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <button
                          type="button"
                          className="rounded p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          aria-label="More actions"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="right">
                        {report.status === 'Ready' && (
                          <>
                            <DropdownMenuItem onClick={() => onDownloadPdf?.(report.id)}>
                              <FileDown className="h-3.5 w-3.5" />
                              <span>Download PDF</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onPrint?.(report.id)}>
                              <Printer className="h-3.5 w-3.5" />
                              <span>Print</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem onClick={() => onDuplicate?.(report.id)}>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Duplicate</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onArchive?.(report.id)}>
                          <Archive className="h-3.5 w-3.5" />
                          <span>Archive</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem destructive onClick={() => onDelete?.(report.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Mobile Compact Cards View ──────────────────────── */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
        {reports.map((report) => (
          <div
            key={report.id}
            onClick={() => {
              if (report.status === 'Ready') {
                router.push(`/reports/${report.id}`);
              }
            }}
            className={cn(
              'p-3.5 space-y-2',
              report.status === 'Ready' ? 'active:bg-slate-50 dark:active:bg-slate-800/40 cursor-pointer' : ''
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                  {report.title}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{report.type}</span>
                  <span>·</span>
                  <span>{formatReportPeriod(report.periodStart, report.periodEnd)}</span>
                </div>
              </div>

              <StatusIndicator
                status={report.status}
                reportId={report.id}
                onRetry={onRetry}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-50 dark:border-slate-800/40">
              <span>Generated {formatReportDate(report.generatedAt)}</span>

              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                {report.status === 'Ready' && (
                  <>
                    <Link href={`/reports/${report.id}`}>
                      <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px]">
                        View
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-[11px]"
                      onClick={() => onDownloadPdf?.(report.id)}
                    >
                      PDF
                    </Button>
                  </>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <button
                      type="button"
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="right">
                    <DropdownMenuItem onClick={() => onDuplicate?.(report.id)}>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Duplicate</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onArchive?.(report.id)}>
                      <Archive className="h-3.5 w-3.5" />
                      <span>Archive</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onClick={() => onDelete?.(report.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
