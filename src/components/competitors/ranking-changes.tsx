'use client';

import * as React from 'react';
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  BarChart2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { cn } from '@/lib/utils';
import { Select } from '@/components/ui/select';
import { Tooltip } from '@/components/ui/tooltip';
import type { RankingChangeItem, RankingMovementType } from '@/data/mock-competitors';

export interface RankingChangesTabProps {
  changes: RankingChangeItem[];
  trendHistory: {
    date: string;
    gains: number;
    losses: number;
    top10Count: number;
  }[];
  competitorName: string;
}

export function RankingChangesTab({
  changes,
  trendHistory,
  competitorName,
}: RankingChangesTabProps) {
  const [movementFilter, setMovementFilter] = React.useState<string>('all');

  const filteredChanges = React.useMemo(() => {
    if (movementFilter === 'all') return changes;
    return changes.filter((c) => c.movementType === movementFilter);
  }, [changes, movementFilter]);

  const renderMovementBadge = (type: RankingMovementType) => {
    switch (type) {
      case 'Gain':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 bg-emerald-500/10 dark:text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            <span>Gain</span>
          </span>
        );
      case 'Entered Top 10':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-500/15 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
            <span>Entered Top 10</span>
          </span>
        );
      case 'Loss':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-rose-600 bg-rose-500/10 dark:text-rose-400">
            <TrendingDown className="h-3 w-3" />
            <span>Loss</span>
          </span>
        );
      case 'Left Top 10':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 bg-rose-500/15 dark:text-rose-300">
            <ArrowDownRight className="h-3 w-3" />
            <span>Left Top 10</span>
          </span>
        );
      case 'New Ranking':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-blue-600 bg-blue-500/10 dark:text-blue-400">
            <ArrowUpRight className="h-3 w-3" />
            <span>New Ranking</span>
          </span>
        );
      case 'Dropped Out':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 bg-slate-500/10 dark:text-slate-400">
            <span>Dropped Out</span>
          </span>
        );
      default:
        return (
          <span className="text-[11px] text-slate-400">
            <span>No Change</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Compact Chart: Gains vs Losses over time */}
      <div className="rounded-lg border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-blue-500" />
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              {competitorName} Ranking Velocity (Last 7 Days)
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-xs bg-emerald-500" />
              <span>Gains</span>
            </span>
            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <span className="h-2 w-2 rounded-xs bg-rose-500" />
              <span>Losses</span>
            </span>
          </div>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendHistory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
              <XAxis dataKey="date" tickLine={false} tick={{ fontSize: 11 }} stroke="#888888" />
              <YAxis tickLine={false} tick={{ fontSize: 11 }} stroke="#888888" allowDecimals={false} />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '0.5rem',
                  fontSize: '11px',
                  color: '#fff',
                }}
              />
              <Bar dataKey="gains" name="Gains" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Bar dataKey="losses" name="Losses" fill="#f43f5e" radius={[3, 3, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Ranking Movement Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
          <div className="w-[160px]">
            <Select
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value)}
              className="h-8 text-xs py-1 px-2"
            >
              <option value="all">All Movements</option>
              <option value="Gain">Gains Only</option>
              <option value="Loss">Losses Only</option>
              <option value="Entered Top 10">Entered Top 10</option>
              <option value="Left Top 10">Left Top 10</option>
              <option value="New Ranking">New Rankings</option>
              <option value="Dropped Out">Dropped Out</option>
            </Select>
          </div>

          <span className="text-xs text-slate-500 font-mono pr-1">
            {filteredChanges.length} movements detected
          </span>
        </div>

        <div className="rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 select-none">
                <tr>
                  <th scope="col" className="py-2.5 px-3 min-w-[190px]">
                    <span>Keyword</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[80px]">
                    <span>Previous</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[80px]">
                    <span>Current</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[90px]">
                    <span>Change</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[140px]">
                    <span>Movement Type</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 min-w-[200px] max-w-[300px]">
                    <span>URL</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[100px]">
                    <span>Detected</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {filteredChanges.length > 0 ? (
                  filteredChanges.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                        {c.keyword}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">
                        {c.previousRank ? `#${c.previousRank}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold">
                        {c.currentRank ? (
                          <span
                            className={
                              c.currentRank <= 3
                                ? 'text-amber-600 dark:text-amber-400'
                                : c.currentRank <= 10
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }
                          >
                            #{c.currentRank}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs">
                        {c.change !== null && c.change !== 0 ? (
                          <span
                            className={cn(
                              'inline-flex items-center gap-0.5 font-semibold',
                              c.change > 0 ? 'text-emerald-500' : 'text-rose-500'
                            )}
                          >
                            {c.change > 0 ? '↑' : '↓'} {Math.abs(c.change)}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {renderMovementBadge(c.movementType)}
                      </td>
                      <td className="py-2.5 px-3 min-w-[200px] max-w-[300px]">
                        <Tooltip content={c.url}>
                          <span className="font-mono text-[11px] text-slate-500 truncate block max-w-[280px]">
                            {c.url}
                          </span>
                        </Tooltip>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {c.detectedAt}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-xs">
                      No ranking changes found matching the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
