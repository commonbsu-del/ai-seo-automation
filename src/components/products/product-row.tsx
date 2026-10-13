
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  MoreHorizontal,
  ExternalLink,
  Sparkles,
  RefreshCw,
  ListTodo,
  Eye,
  AlertTriangle,
  AlertOctagon,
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

  return (
    <tr
      onClick={handleRowClick}
      className="group border-b border-slate-200/80 hover:bg-slate-50/75 dark:border-slate-800/80 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
    >
      {/* 1. Product Name & Category */}
      <td className="py-3 px-3 min-w-[200px] max-w-[260px]">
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
      <td className="py-3 px-3 w-[160px] min-w-[150px]">
        <ProductHealth score={item.seoHealth} size="sm" showBar={true} />
      </td>

      {/* 3. Main Keyword */}
      {columns.mainKeyword && (
        <td className="py-3 px-3 min-w-[160px] max-w-[220px]">
          {item.mainKeyword ? (
            <Tooltip content={item.mainKeyword}>
              <span className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate block max-w-[190px]">
                {item.mainKeyword}
              </span>
            </Tooltip>
          ) : (
            <span className="text-xs text-slate-400 font-mono">—</span>
          )}
        </td>
      )}

      {/* 4. Position */}
      {columns.position && (
        <td className="py-3 px-3 w-[100px] min-w-[90px]">
          {item.currentPosition !== null ? (
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                #{item.currentPosition}
              </span>
              {item.previousPosition && item.previousPosition !== item.currentPosition && (
                <span
                  className={cn(
                    'text-[10px]',
                    item.currentPosition < item.previousPosition
                      ? 'text-emerald-500'
                      : 'text-rose-500'
                  )}
                >
                  {item.currentPosition < item.previousPosition ? '↑' : '↓'}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-400 font-mono">
              {item.seoHealth === null ? '—' : 'Not Ranking'}
            </span>
          )}
        </td>
      )}

      {/* 5. Issues Count */}
      {columns.issues && (
        <td className="py-3 px-3 w-[120px] min-w-[110px]">
          <div className="flex items-center gap-1.5">
            {item.issueCount > 0 ? (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium font-mono',
                  item.criticalIssueCount > 0
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    : item.highIssueCount > 0
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                )}
              >
                {item.criticalIssueCount > 0 ? (
                  <AlertOctagon className="h-3 w-3 text-rose-500" />
                ) : item.highIssueCount > 0 ? (
                  <AlertTriangle className="h-3 w-3 text-amber-500" />
                ) : null}
                <span>{item.issueCount} {item.issueCount === 1 ? 'issue' : 'issues'}</span>
              </span>
            ) : item.seoHealth !== null ? (
              <span className="text-xs text-emerald-500 font-medium">0 issues</span>
            ) : (
              <span className="text-xs text-slate-400 font-mono">—</span>
            )}
          </div>
        </td>
      )}

      {/* 6. Category */}
      {columns.category && (
        <td className="py-3 px-3 w-[120px] min-w-[100px]">
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {item.category}
          </span>
        </td>
      )}

      {/* 7. Search Volume (Optional) */}
      {columns.searchVolume && (
        <td className="py-3 px-3 w-[110px] min-w-[90px]">
          <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
            {item.searchVolume ? `${item.searchVolume}/mo` : '—'}
          </span>
        </td>
      )}

      {/* 8. Last Audit */}
      {columns.lastAudit && (
        <td className="py-3 px-3 w-[130px] min-w-[110px]">
          <Tooltip content={item.lastAuditedAt}>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
              {item.lastAuditedAt.split(' ')[0]}
            </span>
          </Tooltip>
        </td>
      )}

      {/* 9. Row Actions Menu */}
      <td className="py-3 px-3 w-[60px] text-right" onClick={(e) => e.stopPropagation()}>
        <div className="relative inline-block" ref={actionsRef}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActionsOpen((prev) => !prev);
            }}
            className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {actionsOpen && (
            <div className="absolute right-0 z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80 text-left">
              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  router.push(`/products/${item.id}`);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-slate-400" />
                <span>View Product SEO</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onRefreshAudit(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                <span>Refresh Audit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onAskManager(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                <span>Ask SEO Manager</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onCreateTask(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ListTodo className="h-3.5 w-3.5 text-slate-400" />
                <span>Create Task</span>
              </button>

              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

              <a
                href={item.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActionsOpen(false)}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                <span>Open Product Page</span>
              </a>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
