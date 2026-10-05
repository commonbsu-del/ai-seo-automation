'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { OpportunityDetailData } from '@/data/mock-opportunities';

export interface OpportunityMetricsProps {
  metrics: OpportunityDetailData['metrics'];
  className?: string;
}

export function OpportunityMetrics({ metrics, className }: OpportunityMetricsProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-slate-900/90 shadow-2xs overflow-hidden',
        className
      )}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
        {metrics.map((m) => (
          <div key={m.label} className="p-3 text-left">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block truncate">
              {m.label}
            </span>
            <span className="text-base font-bold font-mono text-slate-900 dark:text-white tracking-tight mt-0.5 block">
              {m.value}
            </span>
            {m.subtext && (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate mt-0.5">
                {m.subtext}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
