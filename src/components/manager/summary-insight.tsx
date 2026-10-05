import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SummaryMetricItem } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface SummaryInsightProps {
  metrics: SummaryMetricItem[];
  className?: string;
}

export const SummaryInsight: React.FC<SummaryInsightProps> = ({
  metrics,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900/60 divide-y divide-slate-100 dark:divide-slate-800/80 shadow-2xs overflow-hidden",
        className
      )}
    >
      {metrics.map((item, idx) => (
        <div
          key={idx}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 text-xs hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {item.category}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {item.headline}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {item.details}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-mono block">
                {item.metricLabel}
              </span>
              <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                {item.metricValue}
              </span>
            </div>

            {item.actionHref && (
              <Link
                href={item.actionHref}
                className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 p-1"
                aria-label={`View ${item.category}`}
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
