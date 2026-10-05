'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  MoreHorizontal,
  ExternalLink,
  Sparkles,
  RefreshCw,
  ListTodo,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
} from 'lucide-react';
import type { CompetitorItem } from '@/data/mock-competitors';
import type { CompetitorsColumnVisibilityState } from './competitors-toolbar';

export interface CompetitorRowProps {
  item: CompetitorItem;
  columns: CompetitorsColumnVisibilityState;
  onRefreshAnalysis: (item: CompetitorItem) => void;
  onAskManager: (item: CompetitorItem) => void;
  onCreateTask: (item: CompetitorItem) => void;
}

export function CompetitorRow({
  item,
  columns,
  onRefreshAnalysis,
  onAskManager,
  onCreateTask,
}: CompetitorRowProps) {
  const router = useRouter();
  const [actionsOpen, setActionsOpen] = React.useState(false);
  const actionsRef = React.useRef<HTMLDivElement>(null);

  // Close actions menu on click outside
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRowClick = () => {
    router.push(`/competitors/${item.id}`);
  };

  const renderRecentChanges = () => {
    switch (item.recentChangesType) {
      case 'gain':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
            <span>{item.recentChangesDescription}</span>
          </span>
        );
      case 'loss':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
            <TrendingDown className="h-3.5 w-3.5 shrink-0" />
            <span>{item.recentChangesDescription}</span>
          </span>
        );
      case 'sitemap_signal':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
            <span>{item.recentChangesDescription}</span>
          </span>
        );
      case 'changes':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
            <span>{item.recentChangesDescription}</span>
          </span>
        );
      default:
        return (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {item.recentChangesDescription}
          </span>
        );
    }
  };

  return (
    <tr
      onClick={handleRowClick}
      className="group border-b border-slate-200/70 hover:bg-slate-50/70 dark:border-slate-800/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
    >
      {/* 1. Competitor Name & Domain */}
      <td className="py-2.5 px-3 min-w-[190px] max-w-[240px]">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {item.name}
            </span>
            <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-60 transition-opacity text-slate-400" />
          </div>
          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate mt-0.5">
            {item.domain}
          </span>
        </div>
      </td>

      {/* 2. Type */}
      {columns.type && (
        <td className="py-2.5 px-3 w-[130px] min-w-[120px]">
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {item.type}
          </span>
        </td>
      )}

      {/* 3. Ranking Keywords */}
      {columns.rankingKeywords && (
        <td className="py-2.5 px-3 w-[120px] min-w-[110px]">
          <span className="text-xs font-mono font-medium text-slate-900 dark:text-slate-200">
            {item.rankingKeywords.toLocaleString()}
          </span>
        </td>
      )}

      {/* 4. Top 3 */}
      {columns.top3 && (
        <td className="py-2.5 px-3 w-[90px] min-w-[80px]">
          <span className="text-xs font-mono font-semibold text-amber-600 dark:text-amber-400">
            {item.top3}
          </span>
        </td>
      )}

      {/* 5. Top 10 */}
      {columns.top10 && (
        <td className="py-2.5 px-3 w-[90px] min-w-[80px]">
          <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
            {item.top10}
          </span>
        </td>
      )}

      {/* 6. Keyword Gaps */}
      {columns.keywordGaps && (
        <td className="py-2.5 px-3 w-[110px] min-w-[100px]">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
            <span className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
              {item.keywordGaps}
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              gaps
            </span>
          </div>
        </td>
      )}

      {/* 7. Recent Changes */}
      {columns.recentChanges && (
        <td className="py-2.5 px-3 min-w-[150px] max-w-[200px]">
          {renderRecentChanges()}
        </td>
      )}

      {/* 8. Last Checked */}
      {columns.lastChecked && (
        <td className="py-2.5 px-3 w-[110px] min-w-[100px]">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {item.lastCheckedAt}
          </span>
        </td>
      )}

      {/* 9. Actions Menu */}
      <td className="py-2.5 px-3 w-[50px] text-right" onClick={(e) => e.stopPropagation()}>
        <div className="relative inline-block" ref={actionsRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActionsOpen((prev) => !prev);
            }}
            aria-label={`Actions for ${item.name}`}
            className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>

          {actionsOpen && (
            <div className="absolute right-0 z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80 text-left">
              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  router.push(`/competitors/${item.id}`);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                <span>View Competitor</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onAskManager(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                <span>Ask SEO Manager</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onRefreshAnalysis(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                <span>Refresh Analysis</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onCreateTask(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ListTodo className="h-3.5 w-3.5 text-slate-500" />
                <span>Create Task</span>
              </button>

              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

              <a
                href={`https://${item.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActionsOpen(false)}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                <span>Open Website</span>
              </a>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
