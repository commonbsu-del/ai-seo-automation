'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  Sparkles,
  ListTodo,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Bookmark,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OpportunityPriorityBadge } from './opportunity-priority-badge';
import type { OpportunityItem, OpportunityStatus } from '@/data/mock-opportunities';

export interface OpportunityDetailHeaderProps {
  opportunity: OpportunityItem;
  onOpenCreateTask?: () => void;
  onCreateTask?: () => void;
  onStatusChange: (status: OpportunityStatus) => void;
}

export function OpportunityDetailHeader({
  opportunity,
  onOpenCreateTask,
  onCreateTask,
  onStatusChange,
}: OpportunityDetailHeaderProps) {
  const triggerCreateTask = onOpenCreateTask || onCreateTask;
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

  const handleAskManager = () => {
    const prompt = encodeURIComponent(
      `Analyze SEO opportunity: "${opportunity.title}" for ${opportunity.entityLabel}. What are the primary implementation steps and expected search visibility gains?`
    );
    router.push(`/manager?q=${prompt}`);
  };

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800/80">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link
          href="/opportunities"
          className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Opportunities</span>
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-sm">
          {opportunity.title}
        </span>
      </div>

      {/* Main header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {opportunity.title}
            </h1>

            <OpportunityPriorityBadge priority={opportunity.priority} />

            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
              {opportunity.type}
            </span>

            <span className="inline-flex items-center rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
              {opportunity.status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span>
              Source: <strong className="font-medium text-slate-700 dark:text-slate-300">{opportunity.sourceAgent}</strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span>
              Last updated: <span className="font-medium text-slate-700 dark:text-slate-300">{opportunity.updatedAt}</span>
            </span>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAskManager}
            className="gap-1.5 text-xs h-8 cursor-pointer text-slate-700 dark:text-slate-300"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Ask SEO Manager</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={triggerCreateTask}
            className="gap-1.5 text-xs h-8 cursor-pointer font-medium"
          >
            <ListTodo className="h-3.5 w-3.5" />
            <span>Create Task</span>
          </Button>

          {/* More options menu */}
          <div className="relative inline-block" ref={actionsRef}>
            <button
              type="button"
              onClick={() => setActionsOpen((prev) => !prev)}
              aria-label="More actions"
              className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {actionsOpen && (
              <div className="absolute right-0 z-50 mt-1 w-44 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80 text-left">
                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    onStatusChange('Reviewed');
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Bookmark className="h-3.5 w-3.5 text-slate-400" />
                  <span>Mark Reviewed</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    onStatusChange('Planned');
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                  <span>Mark Planned</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    onStatusChange('Completed');
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30 cursor-pointer"
                >
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Mark Completed</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    onStatusChange('Dismissed');
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5 text-rose-500" />
                  <span>Dismiss</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
