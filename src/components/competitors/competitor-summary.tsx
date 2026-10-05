'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface CompetitorDetailSummaryProps {
  rankingKeywords: number;
  top3: number;
  top10: number;
  keywordGaps: number;
  rankingChanges: number;
  websiteSignals: number;
  className?: string;
}

export function CompetitorDetailSummary({
  rankingKeywords,
  top3,
  top10,
  keywordGaps,
  rankingChanges,
  websiteSignals,
  className,
}: CompetitorDetailSummaryProps) {
  const metrics = [
    { label: 'Ranking Keywords', value: rankingKeywords, color: 'text-slate-900 dark:text-white' },
    { label: 'Top 3', value: top3, color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Top 10', value: top10, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Keyword Gaps', value: keywordGaps, color: 'text-blue-600 dark:text-blue-400' },
    { label: 'Ranking Changes', value: rankingChanges, color: 'text-violet-600 dark:text-violet-400' },
    { label: 'Website Signals', value: websiteSignals, color: 'text-sky-600 dark:text-sky-400' },
  ];

  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-slate-900/90 shadow-2xs overflow-hidden',
        className
      )}
    >
      <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:grid-cols-3 lg:grid-cols-6 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
        {metrics.map((m) => (
          <div key={m.label} className="p-3 text-left">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block truncate">
              {m.label}
            </span>
            <span className={cn('text-base font-bold font-mono tracking-tight mt-0.5 block', m.color)}>
              {m.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
