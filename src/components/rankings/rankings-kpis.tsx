"use client";

import * as React from "react";
import {
  KeyRound,
  Trophy,
  Award,
  Medal,
  TrendingUp,
  TrendingDown,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RankingsKPIs as RankingsKPIData } from "@/data/mock-rankings";

export type KpiRankFilter =
  | "all"
  | "top-3"
  | "top-10"
  | "top-20"
  | "improved"
  | "declined"
  | "new"
  | "dropped-out";

export type RankingKpiFilter = KpiRankFilter;

export interface RankingsKpisProps {
  kpis: RankingsKPIData;
  activeFilter?: KpiRankFilter;
  onSelectKpi?: (filter: KpiRankFilter) => void;
  onFilterChange?: (filter: KpiRankFilter) => void;
  isLoading?: boolean;
  className?: string;
}

export function RankingsKpis({
  kpis,
  activeFilter = "all",
  onSelectKpi,
  onFilterChange,
  isLoading = false,
  className,
}: RankingsKpisProps) {
  const handleSelect = onFilterChange || onSelectKpi;

  if (isLoading) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-slate-800 animate-pulse border border-slate-700/50" />
          ))}
        </div>
      </div>
    );
  }
  const cards = [
    // Primary Tier
    {
      id: "all" as KpiRankFilter,
      label: "Tracked",
      value: kpis.tracked,
      subtitle: "Total keywords",
      icon: KeyRound,
      color: "text-blue-600 dark:text-blue-400",
      bgLight: "bg-blue-50/70 dark:bg-blue-950/40",
      activeRing: "ring-2 ring-blue-600 border-blue-500",
    },
    {
      id: "top-3" as KpiRankFilter,
      label: "Top 3",
      value: kpis.top3,
      subtitle: "Highest impact",
      icon: Trophy,
      color: "text-amber-600 dark:text-amber-400",
      bgLight: "bg-amber-50/70 dark:bg-amber-950/40",
      activeRing: "ring-2 ring-amber-600 border-amber-500",
    },
    {
      id: "top-10" as KpiRankFilter,
      label: "Top 10",
      value: kpis.top10,
      subtitle: "Page 1 coverage",
      icon: Award,
      color: "text-emerald-600 dark:text-emerald-400",
      bgLight: "bg-emerald-50/70 dark:bg-emerald-950/40",
      activeRing: "ring-2 ring-emerald-600 border-emerald-500",
    },
    {
      id: "top-20" as KpiRankFilter,
      label: "Top 20",
      value: kpis.top20,
      subtitle: "Striking distance",
      icon: Medal,
      color: "text-sky-600 dark:text-sky-400",
      bgLight: "bg-sky-50/70 dark:bg-sky-950/40",
      activeRing: "ring-2 ring-sky-600 border-sky-500",
    },
    // Movement Tier
    {
      id: "improved" as KpiRankFilter,
      label: "Improved",
      value: kpis.improved,
      subtitle: "Upward gains",
      icon: TrendingUp,
      color: "text-emerald-600 dark:text-emerald-400",
      bgLight: "bg-emerald-50/70 dark:bg-emerald-950/40",
      activeRing: "ring-2 ring-emerald-600 border-emerald-500",
      isPositive: true,
    },
    {
      id: "declined" as KpiRankFilter,
      label: "Declined",
      value: kpis.declined,
      subtitle: "Lost ground",
      icon: TrendingDown,
      color: "text-rose-600 dark:text-rose-400",
      bgLight: "bg-rose-50/70 dark:bg-rose-950/40",
      activeRing: "ring-2 ring-rose-600 border-rose-500",
      isNegative: true,
    },
    {
      id: "new" as KpiRankFilter,
      label: "New",
      value: kpis.newCount,
      subtitle: "Fresh indexation",
      icon: Sparkles,
      color: "text-blue-600 dark:text-blue-400",
      bgLight: "bg-blue-50/70 dark:bg-blue-950/40",
      activeRing: "ring-2 ring-blue-600 border-blue-500",
    },
    {
      id: "dropped-out" as KpiRankFilter,
      label: "Dropped Out",
      value: kpis.droppedOut,
      subtitle: "Lost top 100",
      icon: AlertTriangle,
      color: "text-amber-600 dark:text-amber-400",
      bgLight: "bg-amber-50/70 dark:bg-amber-950/40",
      activeRing: "ring-2 ring-amber-600 border-amber-500",
    },
  ];

  return (
    <div className={cn("space-y-2", className)}>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActive = activeFilter === card.id;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleSelect?.(isActive && card.id !== "all" ? "all" : card.id)}
              className={cn(
                "group relative flex flex-col justify-between rounded-lg border bg-white p-2.5 text-left transition-all shadow-2xs hover:shadow-sm dark:bg-slate-900",
                isActive
                  ? card.activeRing
                  : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {card.label}
                </span>
                <div
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors",
                    card.bgLight,
                    card.color
                  )}
                >
                  <Icon className="h-3 w-3" />
                </div>
              </div>

              <div className="mt-1 flex items-baseline justify-between gap-1">
                <span
                  className={cn(
                    "font-mono text-lg font-bold tracking-tight",
                    card.isPositive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : card.isNegative
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-slate-900 dark:text-slate-50"
                  )}
                >
                  {card.value}
                </span>
                <span className="text-[9px] text-slate-400 truncate font-normal">
                  {card.subtitle}
                </span>
              </div>

              {isActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-1.5 py-0.2 text-[8px] font-medium text-white dark:bg-slate-100 dark:text-slate-900">
                  Active Filter
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const RankingsKPIs = RankingsKpis;
