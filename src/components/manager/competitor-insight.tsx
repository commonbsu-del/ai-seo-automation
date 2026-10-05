import * as React from "react";
import Link from "next/link";
import { ArrowRight, Radio, Shield } from "lucide-react";
import type { CompetitorInsight } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface CompetitorInsightBlockProps {
  competitor: CompetitorInsight;
  className?: string;
}

export const CompetitorInsightBlock: React.FC<CompetitorInsightBlockProps> = ({
  competitor,
  className,
}) => {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 shadow-2xs",
        className
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Shield className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
              {competitor.competitorName}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
            <span>{competitor.keywordGaps} Gaps</span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span>{competitor.rankingChanges} Moves</span>
          </div>
        </div>

        <div className="mt-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 p-2 border border-amber-200/60 dark:border-amber-900/40 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-[11px] text-amber-800 dark:text-amber-300">
            <Radio className="h-3 w-3 text-amber-600 animate-pulse shrink-0" />
            <span>Verified Signal: {competitor.signalType}</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
            {competitor.recentSignal}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-end">
        <Link
          href={competitor.actionHref || "/competitors"}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <span>View competitor</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};
