'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  MoreHorizontal,
  Sparkles,
  ListTodo,
  ExternalLink,
  CheckCircle,
  Eye,
  XCircle,
  ArrowUpRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import { OpportunityPriorityBadge } from './opportunity-priority-badge';
import type { OpportunityItem, OpportunityStatus } from '@/data/mock-opportunities';
import type { OpportunitiesColumnVisibilityState } from './opportunities-toolbar';

export interface OpportunityRowProps {
  item: OpportunityItem;
  columns: OpportunitiesColumnVisibilityState;
  onOpenCreateTask: (item: OpportunityItem) => void;
  onAskManager: (item: OpportunityItem) => void;
  onStatusChange: (id: string, status: OpportunityStatus) => void;
}

export function OpportunityRow({
  item,
  columns,
  onOpenCreateTask,
  onAskManager,
  onStatusChange,
}: OpportunityRowProps) {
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
    router.push(`/opportunities/${item.id}`);
  };

  const renderStatusBadge = (status: OpportunityStatus) => {
    switch (status) {
      case 'New':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 bg-blue-500/10 dark:text-blue-400">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            <span>New</span>
          </span>
        );
      case 'Reviewed':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800">
            <span>Reviewed</span>
          </span>
        );
      case 'Planned':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-amber-700 bg-amber-500/10 dark:text-amber-400">
            <span>Planned</span>
          </span>
        );
      case 'Task Created':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-violet-700 bg-violet-500/10 dark:text-violet-400">
            <ListTodo className="h-3 w-3" />
            <span>Task Created</span>
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-cyan-700 bg-cyan-500/10 dark:text-cyan-400">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
            <span>In Progress</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 bg-emerald-500/10 dark:text-emerald-400">
            <CheckCircle className="h-3 w-3" />
            <span>Completed</span>
          </span>
        );
      case 'Dismissed':
        return (
          <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-400 bg-slate-100 dark:text-slate-500 dark:bg-slate-900">
            <span>Dismissed</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <tr
      onClick={handleRowClick}
      className={cn(
        'group border-b border-slate-200/70 hover:bg-slate-50/70 dark:border-slate-800/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors',
        item.status === 'Completed' && 'opacity-75',
        item.status === 'Dismissed' && 'opacity-50'
      )}
    >
      {/* 1. Opportunity Title */}
      <td className="py-2.5 px-3 min-w-[220px] max-w-[280px]">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
              {item.title}
            </span>
            <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-60 transition-opacity text-slate-400 shrink-0" />
          </div>
          {item.subtitle && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {item.subtitle}
            </span>
          )}
        </div>
      </td>

      {/* 2. Priority */}
      <td className="py-2.5 px-3 w-[100px] min-w-[95px]">
        <OpportunityPriorityBadge priority={item.priority} />
      </td>

      {/* 3. Type */}
      {columns.type && (
        <td className="py-2.5 px-3 w-[120px] min-w-[110px]">
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {item.type}
          </span>
        </td>
      )}

      {/* 4. Affected Entity */}
      {columns.entity && (
        <td className="py-2.5 px-3 min-w-[150px] max-w-[200px]">
          <Tooltip content={item.entityUrl ? `${item.entityLabel} (${item.entityUrl})` : item.entityLabel}>
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium truncate block max-w-[190px]">
              {item.entityLabel}
            </span>
          </Tooltip>
        </td>
      )}

      {/* 5. Potential */}
      {columns.potential && (
        <td className="py-2.5 px-3 w-[150px] min-w-[130px]">
          <span className="text-xs font-mono font-medium text-slate-900 dark:text-slate-200">
            {item.potential}
          </span>
        </td>
      )}

      {/* 6. Source Agent */}
      {columns.source && (
        <td className="py-2.5 px-3 w-[140px] min-w-[125px]">
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
            {item.sourceAgent}
          </span>
        </td>
      )}

      {/* 7. Status */}
      {columns.status && (
        <td className="py-2.5 px-3 w-[110px] min-w-[100px]">
          {renderStatusBadge(item.status)}
        </td>
      )}

      {/* 8. Updated */}
      {columns.updated && (
        <td className="py-2.5 px-3 w-[100px] min-w-[90px]">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {item.updatedAt}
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
                  router.push(`/opportunities/${item.id}`);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-blue-500" />
                <span>View Opportunity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onOpenCreateTask(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ListTodo className="h-3.5 w-3.5 text-violet-500" />
                <span>Create Task</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onAskManager(item);
                }}
                className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>Ask SEO Manager</span>
              </button>

              {item.entityUrl && (
                <a
                  href={item.entityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setActionsOpen(false)}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  <span>Open Related Entity</span>
                </a>
              )}

              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

              {item.status !== 'Reviewed' && (
                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    onStatusChange(item.id, 'Reviewed');
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <CheckCircle className="h-3.5 w-3.5 text-slate-400" />
                  <span>Mark Reviewed</span>
                </button>
              )}

              {item.status !== 'Dismissed' && (
                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    onStatusChange(item.id, 'Dismissed');
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5 text-rose-500" />
                  <span>Dismiss</span>
                </button>
              )}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
