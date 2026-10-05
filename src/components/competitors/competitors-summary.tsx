'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Building2, Sparkles, AlertTriangle, RefreshCw } from 'lucide-react';

export type CompetitorSummaryFilter = 'all' | 'gaps' | 'changes' | 'threats';

export interface CompetitorsSummaryProps {
  totalCompetitors: number;
  totalKeywordGaps: number;
  importantChanges: number;
  rankingThreats: number;
  activeFilter?: CompetitorSummaryFilter;
  onFilterChange?: (filter: CompetitorSummaryFilter) => void;
  className?: string;
}

export function CompetitorsSummary({
  totalCompetitors,
  totalKeywordGaps,
  importantChanges,
  rankingThreats,
  activeFilter = 'all',
  onFilterChange,
  className,
}: CompetitorsSummaryProps) {
  const items = [
    {
      id: 'all' as CompetitorSummaryFilter,
      label: 'Competitors',
      count: totalCompetitors,
      icon: Building2,
      color: 'text-slate-900 dark:text-slate-100',
      dotColor: 'bg-slate-400',
    },
    {
      id: 'gaps' as CompetitorSummaryFilter,
      label: 'Keyword Gaps',
      count: totalKeywordGaps,
      icon: Sparkles,
      color: 'text-amber-600 dark:text-amber-400',
      dotColor: 'bg-amber-500',
    },
    {
      id: 'changes' as CompetitorSummaryFilter,
      label: 'Important Changes',
      count: importantChanges,
      icon: RefreshCw,
      color: 'text-blue-600 dark:text-blue-400',
      dotColor: 'bg-blue-500',
    },
    {
      id: 'threats' as CompetitorSummaryFilter,
      label: 'Ranking Threats',
      count: rankingThreats,
      icon: AlertTriangle,
      color: 'text-rose-600 dark:text-rose-400',
      dotColor: 'bg-rose-500',
    },
  ];

  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-slate-900/90 shadow-2xs overflow-hidden',
        className
      )}
    >
      <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:grid-cols-4 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
        {items.map((item) => {
          const isSelected = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange?.(item.id)}
              className={cn(
                'group relative flex items-center justify-between p-3 text-left transition-colors cursor-pointer',
                isSelected
                  ? 'bg-blue-50/50 dark:bg-blue-950/20'
                  : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
              )}
            >
              {/* Active top subtle border */}
              {isSelected && (
                <span className="absolute inset-x-0 top-0 h-0.5 bg-blue-600 dark:bg-blue-500" />
              )}

              <div className="flex items-center gap-2.5">
                <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', item.dotColor)} />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {item.label}
                </span>
              </div>

              <span className={cn('text-sm font-semibold font-mono', item.color)}>
                {item.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
