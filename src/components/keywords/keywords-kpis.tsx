"use client";

import * as React from "react";
import { KeyRound, Sparkles, TrendingUp, AlertCircle, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KeywordKPIs } from "@/data/mock-keywords";

export type KpiFilterType = "all" | "opportunities" | "ranking" | "not-ranking" | "high-priority";

export interface KeywordsKpisProps {
  kpis: KeywordKPIs;
  activeFilter?: KpiFilterType;
  onSelectKpi?: (filter: KpiFilterType) => void;
  className?: string;
}

export function KeywordsKpis({
  kpis,
  activeFilter = "all",
  onSelectKpi,
  className,
}: KeywordsKpisProps) {
  const cards = [
    {
      id: "all" as KpiFilterType,
      label: "Total Keywords",
      value: kpis.totalKeywords,
      comparison: kpis.totalKeywordsComparison,
      comparisonPositive: true,
      icon: KeyRound,
      color: "text-blue-600 dark:text-blue-400",
      bgLight: "bg-blue-50/70 dark:bg-blue-950/40",
      activeRing: "ring-2 ring-blue-600 border-blue-500",
    },
    {
      id: "opportunities" as KpiFilterType,
      label: "Opportunities",
      value: kpis.opportunities,
      comparison: kpis.opportunitiesComparison,
      comparisonPositive: true,
      icon: Sparkles,
      color: "text-amber-600 dark:text-amber-400",
      bgLight: "bg-amber-50/70 dark:bg-amber-950/40",
      activeRing: "ring-2 ring-amber-600 border-amber-500",
    },
    {
      id: "ranking" as KpiFilterType,
      label: "Ranking",
      value: kpis.ranking,
      comparison: kpis.rankingComparison,
      comparisonPositive: true,
      icon: TrendingUp,
      color: "text-emerald-600 dark:text-emerald-400",
      bgLight: "bg-emerald-50/70 dark:bg-emerald-950/40",
      activeRing: "ring-2 ring-emerald-600 border-emerald-500",
    },
    {
      id: "not-ranking" as KpiFilterType,
      label: "Not Ranking",
      value: kpis.notRanking,
      comparison: kpis.notRankingComparison,
      comparisonPositive: false,
      icon: AlertCircle,
      color: "text-slate-500 dark:text-slate-400",
      bgLight: "bg-slate-100 dark:bg-slate-800/60",
      activeRing: "ring-2 ring-slate-600 border-slate-500",
    },
    {
      id: "high-priority" as KpiFilterType,
      label: "High Priority",
      value: kpis.highPriority,
      comparison: kpis.highPriorityComparison,
      comparisonPositive: true,
      icon: Flame,
      color: "text-rose-600 dark:text-rose-400",
      bgLight: "bg-rose-50/70 dark:bg-rose-950/40",
      activeRing: "ring-2 ring-rose-600 border-rose-500",
    },
  ];

  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5", className)}>
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectKpi?.(isActive && card.id !== "all" ? "all" : card.id)}
            className={cn(
              "group relative flex flex-col justify-between rounded-lg border bg-white p-3 text-left transition-all shadow-2xs hover:shadow-sm dark:bg-slate-900",
              isActive
                ? card.activeRing
                : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {card.label}
              </span>
              <div
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors",
                  card.bgLight,
                  card.color
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="mt-2 flex items-baseline justify-between gap-1">
              <span className="font-mono text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {card.value}
              </span>
              <span
                className={cn(
                  "text-[10px] font-medium",
                  card.id === "high-priority"
                    ? "text-rose-600 dark:text-rose-400"
                    : card.comparisonPositive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                )}
              >
                {card.comparison}
              </span>
            </div>

            {isActive && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-1.5 py-0.2 text-[9px] font-medium text-white dark:bg-slate-100 dark:text-slate-900">
                Active Filter
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
