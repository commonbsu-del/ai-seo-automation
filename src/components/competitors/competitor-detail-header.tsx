'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  RefreshCw,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CompetitorItem } from '@/data/mock-competitors';

export interface CompetitorDetailHeaderProps {
  competitor: CompetitorItem;
  onRefreshAnalysis: () => void;
}

export function CompetitorDetailHeader({
  competitor,
  onRefreshAnalysis,
}: CompetitorDetailHeaderProps) {
  const router = useRouter();

  const handleAskManager = () => {
    const prompt = encodeURIComponent(
      `Analyze competitor ${competitor.name} (${competitor.domain}) and explain the most important SEO threats, keyword gaps, and recent website signals for Wexley.`
    );
    router.push(`/manager?q=${prompt}`);
  };

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800/80">
      {/* Back button and breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link
          href="/competitors"
          className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Competitors</span>
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {competitor.name}
        </span>
      </div>

      {/* Main header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white font-bold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
            {competitor.name.charAt(0)}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {competitor.name}
              </h1>

              <a
                href={`https://${competitor.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
              >
                <span>{competitor.domain}</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
                {competitor.type}
              </span>

              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>Active</span>
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Last checked:{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {competitor.lastCheckedAt}
              </span>
            </p>
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefreshAnalysis}
            className="gap-1.5 text-xs h-8 cursor-pointer text-slate-700 dark:text-slate-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Analysis</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleAskManager}
            className="gap-1.5 text-xs h-8 cursor-pointer font-medium"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask SEO Manager About {competitor.name}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
