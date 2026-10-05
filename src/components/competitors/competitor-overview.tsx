'use client';

import * as React from 'react';
import {
  AlertTriangle,
  TrendingUp,
  Globe,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import type { CompetitorDetailData } from '@/data/mock-competitors';
import type { CompetitorTabId } from './competitor-tabs';

export interface CompetitorOverviewTabProps {
  data: CompetitorDetailData;
  onNavigateTab: (tab: CompetitorTabId) => void;
}

export function CompetitorOverviewTab({
  data,
  onNavigateTab,
}: CompetitorOverviewTabProps) {
  const { competitor, topThreats, recentSignals } = data;

  return (
    <div className="space-y-4">
      {/* 1. TOP THREATS & KEYWORD GAPS ALERT */}
      <div className="rounded-lg border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
              <AlertTriangle className="h-3 w-3" />
            </span>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Top Ranking Threats vs Wexley
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('keyword-gaps')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
          >
            <span>View all {data.keywordGaps.length} gaps</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {topThreats.map((threat) => (
            <div
              key={threat.keyword}
              className="flex flex-col justify-between rounded-lg border border-slate-200/80 bg-slate-50/50 p-3 dark:border-slate-800/80 dark:bg-slate-950/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      threat.severity === 'HIGH'
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {threat.severity} THREAT
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {threat.volume.toLocaleString()} vol/mo
                  </span>
                </div>

                <div className="font-medium text-xs text-slate-900 dark:text-slate-100 mt-2">
                  {threat.keyword}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">{competitor.name}</span>
                    <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                      #{threat.competitorRank}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Wexley</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {threat.wexleyRank ? `#${threat.wexleyRank}` : 'Not Ranking'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Deficit</span>
                    <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                      {threat.wexleyRank ? `${threat.wexleyRank - threat.competitorRank} pos` : 'Unranked'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
                <Tooltip content={threat.url}>
                  <span className="font-mono text-slate-500 truncate max-w-[180px]">
                    {threat.url}
                  </span>
                </Tooltip>
                <button
                  type="button"
                  onClick={() => onNavigateTab('keyword-gaps')}
                  className="text-blue-600 hover:text-blue-500 dark:text-blue-400 font-medium cursor-pointer"
                >
                  View Gap →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. TWO-COLUMN: RECENT SIGNALS & INVENTORY SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Recent Signals */}
        <div className="rounded-lg border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Recent Intelligence Signals
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('ranking-changes')}
              className="text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 cursor-pointer"
            >
              All changes →
            </button>
          </div>

          <div className="space-y-2">
            {recentSignals.map((sig, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2 rounded-lg border border-slate-200/70 bg-slate-50/50 dark:border-slate-800/70 dark:bg-slate-950/40 text-xs"
              >
                <div className="mt-0.5">
                  {sig.type === 'Ranking Gain' ? (
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  ) : sig.type === 'Website Signal' ? (
                    <Globe className="h-3.5 w-3.5 text-blue-500" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {sig.title}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                      {sig.date}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {sig.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Monitoring Baseline & Inventory */}
        <div className="rounded-lg border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Monitoring Baseline Inventory
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Initial crawl established on {data.baselineBreakdown.baselineDate}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('website-changes')}
              className="text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 cursor-pointer"
            >
              View breakdown →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            <div className="p-2.5 rounded-lg border border-slate-200/70 bg-slate-50/50 dark:border-slate-800/70 dark:bg-slate-950/40">
              <span className="text-[10px] text-slate-400 block">Total Baseline URLs</span>
              <span className="text-base font-bold font-mono text-slate-900 dark:text-white">
                {data.baselineBreakdown.total}
              </span>
            </div>

            {data.baselineBreakdown.categories.slice(0, 4).map((c) => (
              <div
                key={c.category}
                className="p-2.5 rounded-lg border border-slate-200/70 bg-slate-50/50 dark:border-slate-800/70 dark:bg-slate-950/40"
              >
                <span className="text-[10px] text-slate-400 block">{c.category}s</span>
                <span className="text-base font-bold font-mono text-slate-800 dark:text-slate-200">
                  {c.count}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200/70 bg-slate-50/50 p-2.5 text-[11px] text-slate-500 dark:border-slate-800/70 dark:bg-slate-950/40 dark:text-slate-400">
            <p>
              ℹ <strong>Evidence Rule:</strong> Baseline URLs existed when monitoring began and are strictly categorized as baseline inventory, not new launches.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
