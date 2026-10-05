'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { TrendingUp, RefreshCw, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RankingsEmptyStateProps {
  onRefreshClick?: () => void;
}

export function RankingsEmptyState({ onRefreshClick }: RankingsEmptyStateProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/30 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-800/80 text-blue-400 mb-4 ring-8 ring-slate-900">
        <TrendingUp className="h-7 w-7" />
      </div>

      <h3 className="text-base font-semibold text-slate-100">
        No ranking data yet
      </h3>

      <p className="mt-1.5 max-w-sm text-xs text-slate-400 leading-relaxed">
        Add or research keywords in your portfolio, then run your first ranking check to monitor daily SERP movements and trends.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push('/keywords')}
          className="gap-2 text-xs"
        >
          <Compass className="h-3.5 w-3.5" />
          View Keywords
        </Button>

        <Button
          size="sm"
          onClick={onRefreshClick}
          className="gap-2 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Rankings
        </Button>
      </div>
    </div>
  );
}
