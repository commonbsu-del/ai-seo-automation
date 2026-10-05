'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  KeyRound,
  Sparkles,
  TrendingUp,
  Globe,
} from 'lucide-react';

export type CompetitorTabId =
  | 'overview'
  | 'keywords'
  | 'keyword-gaps'
  | 'ranking-changes'
  | 'website-changes';

export interface CompetitorTabsProps {
  activeTab: CompetitorTabId;
  onTabChange: (tab: CompetitorTabId) => void;
  keywordsCount: number;
  keywordGapsCount: number;
  rankingChangesCount: number;
  websiteSignalsCount: number;
  className?: string;
}

export function CompetitorTabs({
  activeTab,
  onTabChange,
  keywordsCount,
  keywordGapsCount,
  rankingChangesCount,
  websiteSignalsCount,
  className,
}: CompetitorTabsProps) {
  const tabs = [
    {
      id: 'overview' as CompetitorTabId,
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'keywords' as CompetitorTabId,
      label: 'Keywords',
      count: keywordsCount,
      icon: KeyRound,
    },
    {
      id: 'keyword-gaps' as CompetitorTabId,
      label: 'Keyword Gaps',
      count: keywordGapsCount,
      icon: Sparkles,
      highlightBadge: true,
    },
    {
      id: 'ranking-changes' as CompetitorTabId,
      label: 'Ranking Changes',
      count: rankingChangesCount,
      icon: TrendingUp,
    },
    {
      id: 'website-changes' as CompetitorTabId,
      label: 'Website Changes',
      count: websiteSignalsCount,
      icon: Globe,
    },
  ];

  return (
    <div
      className={cn(
        'border-b border-slate-200/80 dark:border-slate-800/80 overflow-x-auto scrollbar-none',
        className
      )}
    >
      <nav className="flex space-x-1 sm:space-x-2" aria-label="Competitor Intelligence Tabs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'group relative flex items-center gap-2 py-2.5 px-3 text-xs font-medium whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer',
                isActive
                  ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700'
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>

              {tab.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.2 text-[10px] font-mono font-semibold transition-colors',
                    isActive
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      : tab.highlightBadge
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
