'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Sparkles, AlertTriangle, Flame, CheckCircle2, Layers } from 'lucide-react';
import type { OpportunityPriority } from '@/data/mock-opportunities';

export type OpportunitySummaryFilter = 'all' | OpportunityPriority | 'Completed';

export interface OpportunitiesSummaryProps {
  total: number;
  critical: number;
  high: number;
  medium: number;
  completed: number;
  activeFilter?: OpportunitySummaryFilter;
  onFilterChange?: (filter: OpportunitySummaryFilter) => void;
  className?: string;
}

export function OpportunitiesSummary({
  total,
  critical,
  high,
  medium,
  completed,
  activeFilter = 'all',
  onFilterChange,
  className,
}: OpportunitiesSummaryProps) {
  const items = [
    {
      id: 'all' as OpportunitySummaryFilter,
      label: 'Total Opportunities',
      count: total,
      icon: Layers,
      color: 'text-slate-900 dark:text-slate-100',
      dotColor: 'bg-slate-400',
    },
    {
      id: 'Critical' as OpportunitySummaryFilter,
      label: 'Critical',
      count: critical,
      icon: AlertTriangle,
      color: 'text-rose-600 dark:text-rose-400',
      dotColor: 'bg-rose-500',
    },
    {
      id: 'High' as OpportunitySummaryFilter,
      label: 'High Priority',
      count: high,
      icon: Flame,
      color: 'text-amber-600 dark:text-amber-400',
      dotColor: 'bg-amber-500',
    },
    {
      id: 'Medium' as OpportunitySummaryFilter,
      label: 'Medium Priority',
      count: medium,
      icon: Sparkles,
      color: 'text-blue-600 dark:text-blue-400',
      dotColor: 'bg-blue-500',
    },
    {
      id: 'Completed' as OpportunitySummaryFilter,
      label: 'Completed',
      count: completed,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      dotColor: 'bg-emerald-500',
    },
  ];

  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-slate-900/90 shadow-2xs overflow-hidden',
        className
      )}
    >
      <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:grid-cols-5 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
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

              <div className="flex items-center gap-2">
                <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', item.dotColor)} />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                  {item.label}
                </span>
              </div>

              <span className={cn('text-sm font-semibold font-mono ml-2', item.color)}>
                {item.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
