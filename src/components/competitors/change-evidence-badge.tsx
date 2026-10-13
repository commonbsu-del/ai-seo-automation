'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { WebsiteChangeEvidenceType } from '@/data/mock-competitors';

export interface ChangeEvidenceBadgeProps {
  evidenceType: WebsiteChangeEvidenceType;
  className?: string;
  showDot?: boolean;
}

export function ChangeEvidenceBadge({
  evidenceType,
  className,
  showDot = true,
}: ChangeEvidenceBadgeProps) {
  switch (evidenceType) {
    case 'confirmed_new':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
          <span>Confirmed New</span>
        </span>
      );

    case 'confirmed_updated':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-blue-500/25 bg-blue-500/10 text-blue-400 dark:border-blue-500/30 dark:bg-blue-950/40 dark:text-blue-300',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />}
          <span>Confirmed Updated</span>
        </span>
      );

    case 'sitemap_signal':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-amber-500/25 bg-amber-500/10 text-amber-400 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
          <span>Sitemap Modification Signal</span>
        </span>
      );

    case 'baseline':
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-slate-500/25 bg-slate-500/10 text-slate-400 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />}
          <span>Baseline Inventory</span>
        </span>
      );

    case 'unknown':
    default:
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border border-slate-600/25 bg-slate-600/10 text-slate-400 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400',
            className
          )}
        >
          {showDot && <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />}
          <span>Unknown Evidence</span>
        </span>
      );
  }
}
