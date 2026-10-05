'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { ProductsKPIs, ProductHealthTier } from '@/data/mock-products';

export type ProductKpiFilter = 'all' | ProductHealthTier;

export interface ProductsKpisProps {
  kpis: ProductsKPIs;
  activeFilter?: ProductKpiFilter;
  onFilterChange?: (filter: ProductKpiFilter) => void;
  isLoading?: boolean;
  className?: string;
}

export function ProductsKpis({
  kpis,
  activeFilter = 'all',
  onFilterChange,
  isLoading = false,
  className,
}: ProductsKpisProps) {
  if (isLoading) {
    return (
      <div className={cn('h-14 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse', className)} />
    );
  }

  const items = [
    {
      id: 'all' as ProductKpiFilter,
      label: 'Products',
      count: kpis.total,
      sub: 'Total monitored',
      colorClass: 'text-slate-900 dark:text-slate-100',
      dotClass: 'bg-slate-400',
    },
    {
      id: 'healthy' as ProductKpiFilter,
      label: 'Healthy',
      count: kpis.healthy,
      sub: `${Math.round((kpis.healthy / kpis.total) * 100)}% of catalog`,
      colorClass: 'text-emerald-500 dark:text-emerald-400',
      dotClass: 'bg-emerald-500',
    },
    {
      id: 'needs_attention' as ProductKpiFilter,
      label: 'Needs Attention',
      count: kpis.needsAttention,
      sub: `${Math.round((kpis.needsAttention / kpis.total) * 100)}% of catalog`,
      colorClass: 'text-amber-500 dark:text-amber-400',
      dotClass: 'bg-amber-500',
    },
    {
      id: 'critical' as ProductKpiFilter,
      label: 'Critical',
      count: kpis.critical,
      sub: `${Math.round((kpis.critical / kpis.total) * 100)}% of catalog`,
      colorClass: 'text-rose-500 dark:text-rose-400',
      dotClass: 'bg-rose-500',
    },
    {
      id: 'not_audited' as ProductKpiFilter,
      label: 'Not Audited',
      count: kpis.notAudited,
      sub: 'No crawl score',
      colorClass: 'text-slate-400 dark:text-slate-500',
      dotClass: 'bg-slate-500/50',
    },
  ];

  // Percentages for thin distribution bar
  const healthyPct = (kpis.healthy / kpis.total) * 100;
  const attentionPct = (kpis.needsAttention / kpis.total) * 100;
  const criticalPct = (kpis.critical / kpis.total) * 100;
  const unauditedPct = (kpis.notAudited / kpis.total) * 100;

  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden',
        className
      )}
    >
      {/* Metrics Row */}
      <div className="grid grid-cols-2 divide-y divide-slate-100 sm:grid-cols-5 sm:divide-y-0 sm:divide-x divide-slate-200/60 dark:divide-slate-800/80">
        {items.map((item) => {
          const isSelected = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange?.(item.id)}
              className={cn(
                'group relative flex flex-col justify-center px-4 py-2.5 text-left transition-colors cursor-pointer',
                isSelected
                  ? 'bg-slate-50/80 dark:bg-slate-800/60'
                  : 'hover:bg-slate-50/40 dark:hover:bg-slate-800/30'
              )}
            >
              {/* Subtle top indicator for active filter */}
              {isSelected && (
                <div className="absolute top-0 inset-x-0 h-0.5 bg-blue-600 dark:bg-blue-500" />
              )}

              <div className="flex items-baseline gap-2">
                <span className={cn('font-mono text-xl font-bold tracking-tight', item.colorClass)}>
                  {item.count}
                </span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {item.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', item.dotClass)} />
                <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                  {item.sub}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle thin distribution bar */}
      <div className="h-1 w-full bg-slate-100 dark:bg-slate-950 flex overflow-hidden">
        <div
          style={{ width: `${healthyPct}%` }}
          className="h-full bg-emerald-500/80 dark:bg-emerald-500/70"
          title={`Healthy: ${Math.round(healthyPct)}%`}
        />
        <div
          style={{ width: `${attentionPct}%` }}
          className="h-full bg-amber-500/80 dark:bg-amber-500/70"
          title={`Needs Attention: ${Math.round(attentionPct)}%`}
        />
        <div
          style={{ width: `${criticalPct}%` }}
          className="h-full bg-rose-500/80 dark:bg-rose-500/70"
          title={`Critical: ${Math.round(criticalPct)}%`}
        />
        <div
          style={{ width: `${unauditedPct}%` }}
          className="h-full bg-slate-400/40 dark:bg-slate-700/60"
          title={`Not Audited: ${Math.round(unauditedPct)}%`}
        />
      </div>
    </div>
  );
}
