'use client';

import * as React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { RankingHistoryPoint } from '@/data/mock-rankings';

interface RankingHistoryChartProps {
  history:
    | RankingHistoryPoint[]
    | {
        "30D": RankingHistoryPoint[];
        "3M": RankingHistoryPoint[];
        "6M": RankingHistoryPoint[];
        "1Y": RankingHistoryPoint[];
      };
  currentRank: number | null;
  bestRank: number | null;
}

const emptySubscribe = () => () => {};

export function RankingHistoryChart({ history, currentRank, bestRank }: RankingHistoryChartProps) {
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [timeRange, setTimeRange] = React.useState<'30D' | '3M' | '6M' | '1Y'>('30D');

  // Filter history points based on range
  const filteredData = React.useMemo(() => {
    if (!history) return [];
    if (Array.isArray(history)) {
      if (history.length === 0) return [];
      if (timeRange === '30D') return history.slice(-6);
      if (timeRange === '3M') return history.slice(-9);
      return history;
    }
    return history[timeRange] || [];
  }, [history, timeRange]);

  // Calculate sensible Y-axis bounds (Reversed: 1 is top, e.g. 30 is bottom)
  const yDomain = React.useMemo(() => {
    const ranks = filteredData
      .map((d) => d.position)
      .filter((p): p is number => typeof p === 'number' && p > 0);
    
    if (ranks.length === 0) return [1, 20];
    
    const minRank = Math.min(...ranks);
    const maxRank = Math.max(...ranks);

    // Give some padding at top and bottom
    const topBound = Math.max(1, minRank - 2);
    const bottomBound = Math.max(maxRank + 3, 20);
    return [topBound, bottomBound];
  }, [filteredData]);

  if (!isMounted) {
    return (
      <div className="h-52 w-full animate-pulse rounded-lg bg-slate-900/40 border border-slate-800/60 p-4" />
    );
  }

  if (filteredData.length === 0) {
    return (
      <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 bg-slate-900/20 p-4 text-center">
        <p className="text-xs text-slate-400">No historical ranking data available for this range.</p>
      </div>
    );
  }

  if (filteredData.length === 1) {
    const single = filteredData[0];
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-300">Ranking Trend</span>
            <span className="text-[11px] text-slate-500">(Position #1 at top)</span>
          </div>
        </div>

        <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 bg-slate-900/30 p-4 text-center">
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {single.position !== null ? `#${single.position}` : "—"}
          </div>
          <p className="mt-1 text-xs text-slate-300">Recorded snapshot on {single.date}</p>
          <p className="mt-2 text-[11px] text-slate-400 max-w-xs">
            More history will appear after additional ranking checks.
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
          <span>
            Current: <strong className="text-slate-300 font-mono">#{currentRank ?? "—"}</strong>
          </span>
          <span>
            Best Historical:{" "}
            <strong className="text-emerald-400 font-mono">#{bestRank ?? "—"}</strong>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-300">Ranking Trend</span>
          <span className="text-[11px] text-slate-500">
            (Position #1 at top)
          </span>
        </div>

        {/* Time range buttons */}
        <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 p-0.5">
          {(['30D', '3M', '6M', '1Y'] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                timeRange === range
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="h-48 w-full rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5 pt-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={filteredData}
            margin={{ top: 8, right: 12, left: -22, bottom: 0 }}
          >
            <defs>
              <linearGradient id="rankingTrendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
              strokeOpacity={0.6}
            />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tick={{ fill: '#64748b', fontSize: 10 }}
              dy={5}
            />
            <YAxis
              reversed={true} // #1 is at top
              domain={yDomain}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(val) => `#${val}`}
              allowDecimals={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as RankingHistoryPoint;
                  return (
                    <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-2 shadow-xl backdrop-blur-md">
                      <div className="text-[11px] font-medium text-slate-400">{data.date}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-slate-300">Position:</span>
                        <span className="font-mono text-xs font-semibold text-emerald-400">
                          #{data.position}
                        </span>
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
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#rankingTrendGradient)"
              dot={{ r: 3, fill: '#10b981', stroke: '#020617', strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: '#34d399', stroke: '#0f172a', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
        <span>Current: <strong className="text-slate-300 font-mono">#{currentRank ?? '—'}</strong></span>
        <span>Best Historical: <strong className="text-emerald-400 font-mono">#{bestRank ?? '—'}</strong></span>
      </div>
    </div>
  );
}
