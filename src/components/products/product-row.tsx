'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  MoreHorizontal,
  ExternalLink,
  Sparkles,
  RefreshCw,
  ListTodo,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import { ProductHealth } from './product-health';
import type { ProductDetailItem } from '@/data/mock-products';
import type { ProductsColumnVisibilityState } from './products-toolbar';

export interface ProductRowProps {
  item: ProductDetailItem;
  columns: ProductsColumnVisibilityState;
  onRefreshAudit: (item: ProductDetailItem) => void;
  onAskManager: (item: ProductDetailItem) => void;
  onCreateTask: (item: ProductDetailItem) => void;
}

export function ProductRow({
  item,
  columns,
  onRefreshAudit,
  onAskManager,
  onCreateTask,
}: ProductRowProps) {
  const router = useRouter();
  const [actionsOpen, setActionsOpen] = React.useState(false);
  const actionsRef = React.useRef<HTMLDivElement>(null);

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
    router.push(`/products/${item.id}`);
  };

  // Human-readable Last Audit formatting fix (Never raw numbers)
  const formatLastAudit = (val: string) => {
    if (!val || val === 'Never') return 'Never';
    // If string has a timestamp e.g. "Today 10:30 AM", "Yesterday 4:00 PM", "5 days ago"
    return val;
  };

  return (
    <tr
      onClick={handleRowClick}
      className="group border-b border-slate-200/70 hover:bg-slate-50/70 dark:border-slate-800/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
    >
      {/* 1. Product Name & Category */}
      <td className="py-2.5 px-3 min-w-[190px] max-w-[240px]">
        <div className="flex flex-col">
          <Tooltip content={item.title}>
            <span className="font-medium text-slate-900 dark:text-slate-100 truncate block text-xs">
              {item.title}
            </span>
          </Tooltip>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
            {item.category}
          </span>
        </div>
      </td>

      {/* 2. SEO Health */}
      <td className="py-2.5 px-3 w-[140px] min-w-[130px]">
        <ProductHealth score={item.seoHealth} size="sm" showBar={true} />
      </td>

      {/* 3. Main Keyword */}
      {columns.mainKeyword && (
        <td className="py-2.5 px-3 min-w-[170px] max-w-[230px]">
          {item.mainKeyword ? (
            <Tooltip content={item.mainKeyword}>
              <span className="text-xs text-slate-700 dark:text-slate-300 truncate block max-w-[200px]">
                {item.mainKeyword}
              </span>
            </Tooltip>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">—</span>
          )}
        </td>
      )}

      {/* 4. Position */}
      {columns.position && (
        <td className="py-2.5 px-3 w-[95px] min-w-[85px]">
          {item.currentPosition !== null ? (
            <div className="flex items-center gap-1 font-mono text-xs">
              <span
                className={cn(
                  'font-semibold',
                  item.currentPosition <= 3
                    ? 'text-amber-500 dark:text-amber-400'
                    : item.currentPosition <= 10
                    ? 'text-emerald-500 dark:text-emerald-400'
                    : 'text-slate-900 dark:text-slate-100'
                )}
              >
                #{item.currentPosition}
              </span>
              {item.previousPosition && item.previousPosition !== item.currentPosition && (
                <span
                  className={cn(
                    'text-[11px] font-sans font-semibold',
                    item.currentPosition < item.previousPosition
                      ? 'text-emerald-500'
                      : 'text-rose-500'
                  )}
                  title={`Previous position: #${item.previousPosition}`}
                >
                  {item.currentPosition < item.previousPosition ? '↑' : '↓'}
                  {Math.abs(item.previousPosition - item.currentPosition) > 1
                    ? ` ${Math.abs(item.previousPosition - item.currentPosition)}`
                    : ''}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {item.seoHealth === null ? '—' : 'Not Ranking'}
            </span>
          )}
        </td>
      )}

      {/* 5. Issues Count (Clean with subtle severity dot) */}
      {columns.issues && (
        <td className="py-2.5 px-3 w-[110px] min-w-[100px]">
          <div className="flex items-center gap-1.5">
            {item.issueCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full shrink-0',
                    item.criticalIssueCount > 0
                      ? 'bg-rose-500 ring-2 ring-rose-500/20'
                      : item.highIssueCount > 0
                      ? 'bg-amber-500 ring-2 ring-amber-500/20'
                      : 'bg-sky-400'
                  )}
                />
                <span className="font-mono">{item.issueCount}</span>
                <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                  {item.issueCount === 1 ? 'issue' : 'issues'}
                </span>
              </span>
            ) : item.seoHealth !== null ? (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-500 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                <span>0 issues</span>
              </span>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">—</span>
            )}
          </div>
        </td>
      )}

      {/* 6. Category (Plain muted text, not badges) */}
      {columns.category && (
        <td className="py-2.5 px-3 w-[110px] min-w-[95px]">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {item.category}
          </span>
        </td>
      )}

      {/* 7. Search Volume (Optional) */}
      {columns.searchVolume && (
        <td className="py-2.5 px-3 w-[100px] min-w-[90px]">
          <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
            {item.searchVolume ? `${item.searchVolume.toLocaleString()}/mo` : '—'}
          </span>
        </td>
      )}

      {/* 8. Last Audit (Clean readable string) */}
      {columns.lastAudit && (
        <td className="py-2.5 px-3 w-[115px] min-w-[105px]">
          <Tooltip content={item.lastAuditedAt}>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
              {formatLastAudit(item.lastAuditedAt)}
            </span>
          </Tooltip>
        </td>
      )}

      {/* 9. Row Actions Menu */}
      <td className="py-2.5 px-3 w-[50px] text-right" onClick={(e) => e.stopPropagation()}>
        <div className="relative inline-block" ref={actionsRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActionsOpen((prev) => !prev);
            }}
            aria-label={`Actions for ${item.title}`}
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
                  router.push(`/products/${item.id}`);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                <span>View Product SEO</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onRefreshAudit(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-emerald-500" />
                <span>Refresh Audit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onAskManager(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                <span>Ask SEO Manager</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onCreateTask(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ListTodo className="h-3.5 w-3.5 text-amber-500" />
                <span>Create Task</span>
              </button>

              <a
                href={item.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => setActionsOpen(false)}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                <span>Open Live Product ↗</span>
              </a>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
