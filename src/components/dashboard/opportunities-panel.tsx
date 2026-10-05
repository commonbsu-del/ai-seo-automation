"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DashboardOpportunity } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export interface OpportunitiesPanelProps {
  opportunities: DashboardOpportunity[];
  className?: string;
}

export const OpportunitiesPanel: React.FC<OpportunitiesPanelProps> = ({
  opportunities,
  className,
}) => {
  return (
    <Card className={cn("w-full flex flex-col justify-between", className)}>
      <CardHeader className="flex flex-row items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              SEO Opportunities
            </CardTitle>
            <span className="flex items-center gap-1 font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded">
              <Sparkles className="h-3 w-3 text-blue-500" />
              <span>{opportunities.length} Unlocked</span>
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            High-leverage keyword clusters, product metadata fixes, and competitor gaps.
          </CardDescription>
        </div>

        <Link href="/opportunities">
          <Button variant="outline" size="sm" className="h-7 text-xs" rightIcon={<ArrowRight className="h-3 w-3" />}>
            View Opportunities
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="pt-4 divide-y divide-slate-100 dark:divide-slate-800">
        {opportunities.map((opp) => (
          <div
            key={opp.id}
            className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={opp.priority === "HIGH" ? "danger" : "warning"}
                  className="text-[10px] font-bold"
                >
                  {opp.priority}
                </Badge>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                  {opp.source}
                </span>
                <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {opp.potential}
                </span>
              </div>

              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {opp.title}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                {opp.details}
              </p>
            </div>

            <div className="self-end sm:self-center shrink-0">
              <Link href={opp.actionHref}>
                <Button variant="ghost" size="sm" className="h-7 text-xs px-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  View
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
