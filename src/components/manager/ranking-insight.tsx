import * as React from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, Globe, Minus } from "lucide-react";
import type { RankingInsight } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface RankingInsightBlockProps {
  ranking: RankingInsight;
  className?: string;
}

export const RankingInsightBlock: React.FC<RankingInsightBlockProps> = ({
  ranking,
  className,
}) => {
  const isUp = ranking.direction === "up";
  const isDown = ranking.direction === "down";

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 shadow-2xs",
        className
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate block">
              {ranking.keyword}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono mt-0.5 truncate">
              <Globe className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{ranking.rankingUrl}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-xs text-slate-400 line-through">
              #{ranking.previousPosition}
            </span>
            <ArrowRight className="h-3 w-3 text-slate-400" />
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              #{ranking.currentPosition}
            </span>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold px-2 py-0.5 rounded",
              isDown && "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
              isUp && "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
              !isUp && !isDown && "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
            )}
          >
            {isDown && <ArrowDown className="h-3 w-3" />}
            {isUp && <ArrowUp className="h-3 w-3" />}
            {!isUp && !isDown && <Minus className="h-3 w-3" />}
            {ranking.change} positions
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {isDown ? "Drop detected in latest crawl" : "Gain recorded in latest crawl"}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-end">
        <Link
          href={ranking.actionHref || "/rankings"}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <span>View ranking</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};
