"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown, Plus, Minus, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { RankingHealthData } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export interface RankingHealthPanelProps {
  data: RankingHealthData;
  className?: string;
}

export const RankingHealthPanel: React.FC<RankingHealthPanelProps> = ({ data, className }) => {
  return (
    <Card className={cn("w-full flex flex-col justify-between", className)}>
      <CardHeader className="flex flex-row items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              Ranking Health
            </CardTitle>
            <span className="flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
              <ArrowUp className="h-3 w-3" />
              <span>{data.improved - data.declined >= 0 ? `+${data.improved - data.declined}` : `${data.improved - data.declined}`} Net</span>
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            SERP position tiers and 7-day keyword movements.
          </CardDescription>
        </div>

        <Link href="/rankings">
          <Button variant="outline" size="sm" className="h-7 text-xs" rightIcon={<ArrowRight className="h-3 w-3" />}>
            View Rankings
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* 4 Summary Tier Badges */}
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-[10px] font-semibold text-slate-400 uppercase">Tracked</span>
            <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
              {data.trackedKeywords}
            </p>
          </div>

          <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-2 dark:border-emerald-900/30 dark:bg-emerald-950/20">
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase">
              Top 3
            </span>
            <p className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
              {data.top3}
            </p>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-2 dark:border-blue-900/30 dark:bg-blue-950/20">
            <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 uppercase">
              Top 10
            </span>
            <p className="text-base font-bold font-mono text-blue-700 dark:text-blue-300 mt-0.5">
              {data.top10}
            </p>
          </div>

          <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-2 dark:border-indigo-900/30 dark:bg-indigo-950/20">
            <span className="text-[10px] font-semibold text-indigo-700 dark:text-indigo-400 uppercase">
              Top 20
            </span>
            <p className="text-base font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
              {data.top20}
            </p>
          </div>
        </div>

        {/* 7-Day Net Movement Pills */}
        <div className="grid grid-cols-4 gap-1.5 py-1 text-xs">
          <div className="flex items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30 py-1 px-1.5 rounded-md font-medium text-[11px]">
            <ArrowUp className="h-3 w-3" />
            <span>{data.improved} Improved</span>
          </div>

          <div className="flex items-center justify-center gap-1 text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/30 py-1 px-1.5 rounded-md font-medium text-[11px]">
            <ArrowDown className="h-3 w-3" />
            <span>{data.declined} Declined</span>
          </div>

          <div className="flex items-center justify-center gap-1 text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30 py-1 px-1.5 rounded-md font-medium text-[11px]">
            <Plus className="h-3 w-3" />
            <span>{data.newRankings} New</span>
          </div>

          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 py-1 px-1.5 rounded-md font-medium text-[11px]">
            <Minus className="h-3 w-3" />
            <span>{data.droppedOut} Dropped</span>
          </div>
        </div>

        {/* Compact Ranking Distribution Horizontal Bars */}
        <div className="space-y-2 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
            SERP Ranking Distribution
          </span>

          <div className="space-y-1.5 text-xs">
            {data.distribution.map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-[11px]">
                <span className="w-20 font-medium text-slate-600 dark:text-slate-300 shrink-0">
                  {item.label}
                </span>
                <div className="flex-1 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all", item.color)}
                    style={{ width: `${Math.max(5, item.percentage * 2.5)}%` }}
                  />
                </div>
                <div className="w-12 text-right font-mono font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                  {item.count}
                </div>
                <div className="w-10 text-right font-mono text-[10px] text-slate-400 shrink-0">
                  {item.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
