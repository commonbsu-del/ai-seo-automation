"use client";

import * as React from "react";
import { Layers, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  MOCK_CLUSTERS_SUMMARY,
  formatVolume,
  getDifficultyDescriptor,
} from "@/data/mock-keywords";

export interface KeywordClustersViewProps {
  onSelectCluster: (clusterName: string) => void;
  className?: string;
}

export function KeywordClustersView({
  onSelectCluster,
  className,
}: KeywordClustersViewProps) {
  return (
    <div className={className}>
      <div className="rounded-lg border border-slate-200 bg-white shadow-2xs overflow-hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Keyword Intent Clusters
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Aggregated search demand and competitive difficulty across topical clusters
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {MOCK_CLUSTERS_SUMMARY.length} Active Clusters
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
              <tr>
                <th className="py-2.5 pl-4 pr-3">Cluster Topic</th>
                <th className="py-2.5 px-3 text-right">Keywords</th>
                <th className="py-2.5 px-3 text-right">Total Volume</th>
                <th className="py-2.5 px-3 text-center">Avg Difficulty</th>
                <th className="py-2.5 px-3 text-center">Opportunities</th>
                <th className="py-2.5 pr-4 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {MOCK_CLUSTERS_SUMMARY.map((c) => {
                const diff = getDifficultyDescriptor(c.avgDifficulty);
                return (
                  <tr
                    key={c.cluster}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 pl-4 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                      <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{c.cluster}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-medium text-slate-700 dark:text-slate-300">
                      {c.keywordCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {formatVolume(c.totalVolume)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded border ${diff.colorClass}`}>
                        {c.avgDifficulty} • {diff.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        <Sparkles className="h-3 w-3" />
                        {c.opportunitiesCount} high
                      </span>
                    </td>
                    <td className="py-3 pr-4 pl-2 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onSelectCluster(c.cluster)}
                        className="h-7 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
                        rightIcon={<ArrowRight className="h-3 w-3" />}
                      >
                        Filter Keywords
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
