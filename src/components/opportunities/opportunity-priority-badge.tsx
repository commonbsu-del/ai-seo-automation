'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { OpportunityPriority } from '@/data/mock-opportunities';

export interface OpportunityPriorityBadgeProps {
  priority: OpportunityPriority;
  className?: string;
  showDot?: boolean;
}

export function OpportunityPriorityBadge({
  priority,
  className,
  showDot = true,
}: OpportunityPriorityBadgeProps) {
  switch (priority) {
    case 'Critical':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold border border-rose-500/25 bg-rose-500/10 text-rose-500 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-400',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />}
          <span>Critical</span>
        </span>
      );

    case 'High':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold border border-amber-500/25 bg-amber-500/10 text-amber-500 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-400',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />}
          <span>High</span>
        </span>
      );

    case 'Medium':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-blue-500/25 bg-blue-500/10 text-blue-500 dark:border-blue-500/30 dark:bg-blue-950/40 dark:text-blue-300',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />}
          <span>Medium</span>
        </span>
      );

    case 'Low':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-slate-500/25 bg-slate-500/10 text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />}
          <span>Low</span>
        </span>
      );

    default:
      return null;
  }
}
