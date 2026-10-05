"use client";

import * as React from "react";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  WEXLEY_RANKING_DISTRIBUTION,
  type DistributionBucket,
} from "@/data/mock-rankings";

export interface RankingDistributionProps {
  distribution?: DistributionBucket[];
  activeBucket?: string | null;
  onSelectBucket?: (bucketId: string) => void;
  className?: string;
}

export function RankingDistribution({
  distribution = WEXLEY_RANKING_DISTRIBUTION,
  activeBucket = null,
  onSelectBucket,
  className,
}: RankingDistributionProps) {
  const total = distribution.reduce((sum, b) => sum + b.count, 0);

  return (
    <div
      className={cn(
        "rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
            <BarChart3 className="h-3 w-3" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Ranking Distribution
            </h3>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Breakdown across SERP visibility tiers ({total} tracked keywords)
            </span>
          </div>
        </div>

        {activeBucket && (
          <button
            type="button"
            onClick={() => onSelectBucket?.("all")}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Reset Bucket Filter
          </button>
        )}
      </div>

      {/* Segmented Stacked Progress Bar */}
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 dark:bg-slate-800">
        {distribution.map((bucket) => {
          const pct = (bucket.count / total) * 100;
          const isSelected = activeBucket === bucket.id;
          return (
            <div
              key={bucket.id}
              style={{ width: `${pct}%`, backgroundColor: bucket.barColor }}
              title={`${bucket.label}: ${bucket.count} keywords (${pct.toFixed(1)}%)`}
              onClick={() => onSelectBucket?.(bucket.id)}
              className={cn(
                "h-full first:rounded-l-full last:rounded-r-full transition-opacity cursor-pointer",
                activeBucket && !isSelected ? "opacity-35" : "opacity-100",
                isSelected && "ring-2 ring-white dark:ring-slate-900 z-10 scale-y-110"
              )}
            />
          );
        })}
      </div>

      {/* Bucket Tiles / Legend */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {distribution.map((bucket) => {
          const pct = ((bucket.count / total) * 100).toFixed(1);
          const isSelected = activeBucket === bucket.id;

          return (
            <button
              key={bucket.id}
              type="button"
              onClick={() => onSelectBucket?.(isSelected ? "all" : bucket.id)}
              className={cn(
                "flex items-center justify-between rounded-md border p-2 text-left transition-colors",
                isSelected
                  ? "border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/40"
                  : "border-slate-100 bg-slate-50/50 hover:bg-slate-100/70 dark:border-slate-800/80 dark:bg-slate-900/50 dark:hover:bg-slate-800/60"
              )}
            >
              <div className="min-w-0 pr-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: bucket.barColor }}
                  />
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {bucket.label}
                  </span>
                </div>
                <span className="text-[9px] text-slate-400 block pl-3.5">
                  {bucket.rangeLabel}
                </span>
              </div>

              <div className="text-right shrink-0">
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                  {bucket.count}
                </span>
                <span className="text-[9px] text-slate-400 block font-mono">
                  {pct}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
