'use client';

import * as React from 'react';

interface ReportsSummaryProps {
  total: number;
  monthly: number;
  weekly: number;
  custom: number;
  ready?: number;
  partial?: number;
  generating?: number;
  failed?: number;
  archived?: number;
}

export function ReportsSummary({
  total,
  monthly,
  weekly,
  custom,
  ready = 0,
  partial = 0,
  generating = 0,
  failed = 0,
  archived = 0,
}: ReportsSummaryProps) {
  return (
    <div className="rounded-lg border border-slate-200/80 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs">
      {/* Left: Volume & Type breakdown */}
      <div className="flex items-center gap-3 sm:gap-4 divide-x divide-slate-200 dark:divide-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-slate-900 dark:text-white font-mono text-sm">
            {total}
          </span>
          <span className="text-slate-500 dark:text-slate-400 font-medium">
            Reports
          </span>
        </div>

        <div className="pl-3 sm:pl-4 flex items-center gap-1.5">
          <span className="font-semibold text-slate-900 dark:text-white font-mono">
            {monthly}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Monthly
          </span>
        </div>

        <div className="pl-3 sm:pl-4 flex items-center gap-1.5">
          <span className="font-semibold text-slate-900 dark:text-white font-mono">
            {weekly}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Weekly
          </span>
        </div>

        <div className="pl-3 sm:pl-4 flex items-center gap-1.5">
          <span className="font-semibold text-slate-900 dark:text-white font-mono">
            {custom}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Custom
          </span>
        </div>
      </div>

      {/* Right: Status summary */}
      <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-medium pt-1 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>{ready} Ready</span>
        </div>
        {partial > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span className="text-amber-600 dark:text-amber-400">{partial} Partial</span>
          </div>
        )}
        {generating > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-blue-600 dark:text-blue-400">{generating} Generating</span>
          </div>
        )}
        {failed > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span className="text-rose-500">{failed} Failed</span>
          </div>
        )}
        {archived > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            <span>{archived} Archived</span>
          </div>
        )}
      </div>
    </div>
  );
}
