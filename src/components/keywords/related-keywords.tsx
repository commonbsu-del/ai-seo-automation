"use client";

import * as React from "react";
import { Layers, ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatVolume, type RelatedKeywordItem } from "@/data/mock-keywords";

export interface RelatedKeywordsProps {
  cluster: string;
  relatedKeywords: RelatedKeywordItem[];
  onSelectKeyword?: (keyword: string) => void;
  onViewCluster?: (cluster: string) => void;
}

export function RelatedKeywords({
  cluster,
  relatedKeywords,
  onSelectKeyword,
  onViewCluster,
}: RelatedKeywordsProps) {
  if (!relatedKeywords || relatedKeywords.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900/60">
        No closely related keywords tracked in this cluster.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Related Keywords in Cluster
          </h4>
        </div>
        {onViewCluster && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700"
            onClick={() => onViewCluster(cluster)}
            rightIcon={<ArrowUpRight className="h-3 w-3" />}
          >
            View Cluster
          </Button>
        )}
      </div>

      <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
        {relatedKeywords.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between py-2 text-xs hover:bg-slate-50/60 -mx-1 px-1 rounded transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0 pr-2">
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <button
                type="button"
                onClick={() => onSelectKeyword?.(item.keyword)}
                className="font-medium text-slate-800 hover:text-blue-600 truncate text-left dark:text-slate-200 dark:hover:text-blue-400"
              >
                {item.keyword}
              </button>
            </div>

            <div className="flex items-center gap-3 shrink-0 text-[11px] font-mono">
              <span className="text-slate-500 dark:text-slate-400">
                {formatVolume(item.volume)}
              </span>
              <span
                className={`font-semibold ${
                  item.position
                    ? "text-slate-800 dark:text-slate-200"
                    : "text-slate-400 dark:text-slate-500 font-normal italic"
                }`}
              >
                {item.position ? `#${item.position}` : "Not Ranking"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
