"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CompetitorSummaryData } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export interface CompetitorsPanelProps {
  data: CompetitorSummaryData;
  className?: string;
}

export const CompetitorsPanel: React.FC<CompetitorsPanelProps> = ({ data, className }) => {
  return (
    <Card className={cn("w-full flex flex-col justify-between", className)}>
      <CardHeader className="flex flex-row items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              Competitor Intelligence
            </CardTitle>
            <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {data.monitoredCount} Domains Monitored
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            SERP overlaps, keyword gaps, and verified competitor website change signals.
          </CardDescription>
        </div>

        <Link href="/competitors">
          <Button variant="outline" size="sm" className="h-7 text-xs" rightIcon={<ArrowRight className="h-3 w-3" />}>
            View Competitors
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* KPI Mini Row */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Monitored</span>
            <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">
              {data.monitoredCount}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold uppercase">
              Signals Detected
            </span>
            <p className="font-mono font-bold text-sm text-amber-700 dark:text-amber-300 mt-0.5">
              {data.importantChangesCount}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
            <span className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold uppercase">
              Keyword Gaps
            </span>
            <p className="font-mono font-bold text-sm text-blue-700 dark:text-blue-300 mt-0.5">
              {data.keywordGapsCount}
            </p>
          </div>
        </div>

        {/* Competitor Items List */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          {data.competitors.map((comp) => (
            <div
              key={comp.id}
              className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                    {comp.name}
                  </h4>
                  <Badge variant="neutral" className="text-[10px] font-mono">
                    {comp.rankingKeywords} Keywords
                  </Badge>
                  <span className="font-mono text-[11px] text-slate-500">
                    {comp.top10} Top 10
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                  <span className="text-slate-400">Recent Signal:</span>
                  <span
                    className={cn(
                      "font-medium",
                      comp.signalType === "Sitemap Modification"
                        ? "text-amber-600 dark:text-amber-400"
                        : comp.signalType === "Ranking Change"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-slate-400"
                    )}
                  >
                    {comp.recentSignal}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {comp.keywordGaps} Gaps
                </span>
                <Link href="/competitors">
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px]">
                    View
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
