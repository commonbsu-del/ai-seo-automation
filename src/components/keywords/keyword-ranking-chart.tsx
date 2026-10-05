"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RankingHistoryPoint } from "@/data/mock-keywords";

const emptySubscribe = () => () => {};

export interface KeywordRankingChartProps {
  history: {
    "30D": RankingHistoryPoint[];
    "3M": RankingHistoryPoint[];
    "6M": RankingHistoryPoint[];
  };
  currentPosition: number | null;
  bestPosition: number | null;
  className?: string;
}

export function KeywordRankingChart({
  history,
  currentPosition,
  bestPosition,
  className,
}: KeywordRankingChartProps) {
  const [range, setRange] = React.useState<"30D" | "3M" | "6M">("30D");
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);

  const data = history[range] || [];

  // Calculate min & max for YAxis bounds
  // Ranking: lower number is higher/better. Position 1 is at the top.
  const positions = data.map((d) => d.position).filter((p) => p > 0);
  const minPos = positions.length > 0 ? Math.min(...positions) : 1;
  const maxPos = positions.length > 0 ? Math.max(...positions) : 50;

  // Domain with breathing room, ensuring position 1 is possible at top
  const yDomainTop = Math.max(1, minPos - 2);
  const yDomainBottom = Math.min(100, maxPos + 3);

  return (
    <div className={cn("rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/40", className)}>
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
            <TrendingUp className="h-3 w-3" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Ranking History
            </h4>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Lower number is better • Top axis is #1
            </span>
          </div>
        </div>

        {/* Range Selector */}
        <div className="flex items-center rounded-md border border-slate-200 bg-white p-0.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950">
          {(["30D", "3M", "6M"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium transition-colors",
                range === r
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          No ranking history tracked for this keyword yet.
        </div>
      ) : (
        <div className="relative h-44 w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 10, right: 12, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="rankGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                  className="dark:stroke-slate-800"
                  opacity={0.6}
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  dy={4}
                />
                <YAxis
                  reversed={true} // Lower number at top (Position 1 is top/best!)
                  domain={[yDomainTop, yDomainBottom]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  tickFormatter={(val: number) => `#${val}`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const pos = payload[0].value as number;
                      return (
                        <div className="rounded-md border border-slate-200 bg-white p-2 shadow-md dark:border-slate-800 dark:bg-slate-900">
                          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                            {label}
                          </p>
                          <div className="mt-0.5 flex items-baseline gap-1.5">
                            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                              Position #{pos}
                            </span>
                            {bestPosition && pos <= bestPosition && (
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                                (Best)
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="position"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#rankGradient)"
                  dot={{ r: 2.5, fill: "#2563eb", strokeWidth: 1, stroke: "#ffffff" }}
                  activeDot={{ r: 4, fill: "#1d4ed8" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded bg-slate-200/50 dark:bg-slate-800/40" />
          )}
        </div>
      )}

      {/* Footer stats */}
      <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[11px] text-slate-500 dark:border-slate-800/60 dark:text-slate-400">
        <span className="flex items-center gap-1">
          Current:{" "}
          <strong className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {currentPosition ? `#${currentPosition}` : "Not Ranking"}
          </strong>
        </span>
        {bestPosition && (
          <span className="flex items-center gap-1">
            Historical Best:{" "}
            <strong className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              #{bestPosition}
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}
