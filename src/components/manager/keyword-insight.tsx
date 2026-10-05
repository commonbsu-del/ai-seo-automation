import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { KeywordInsight } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface KeywordInsightBlockProps {
  keyword: KeywordInsight;
  className?: string;
}

export const KeywordInsightBlock: React.FC<KeywordInsightBlockProps> = ({
  keyword,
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
            <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
              {keyword.keyword}
            </span>
          </div>

          <span
            className={cn(
              "shrink-0 font-mono text-[10px] font-medium px-1.5 py-0.5 rounded",
              keyword.opportunity === "High"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
            )}
          >
            {keyword.opportunity} Opp
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          <span>{keyword.searchVolume} vol</span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span>KD {keyword.difficulty}</span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span>{keyword.intent}</span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span className="text-slate-700 dark:text-slate-300 font-medium">
            {keyword.currentRank}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-end">
        <Link
          href={keyword.actionHref || "/keywords"}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <span>View keyword</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};
