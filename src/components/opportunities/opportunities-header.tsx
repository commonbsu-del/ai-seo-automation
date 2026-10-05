'use client';

import * as React from 'react';
import { Download, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export interface OpportunitiesHeaderProps {
  clientName?: string;
  lastUpdated?: string;
  totalOpportunities?: number;
  onOpenQuickTask?: () => void;
}

export function OpportunitiesHeader({
  clientName = 'Wexley',
  lastUpdated = 'Today, 11:20 AM',
  totalOpportunities = 42,
  onOpenQuickTask,
}: OpportunitiesHeaderProps) {
  const { showToast } = useToast();

  const handleExport = () => {
    showToast({
      title: 'Export Queued',
      description: `Exporting ${totalOpportunities} SEO growth opportunities as CSV...`,
      type: 'info',
    });
  };

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800/80">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          SEO Opportunities
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          <span>
            Prioritize the most important growth opportunities for{' '}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              {clientName}
            </strong>
            .
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
          <span>
            Last updated:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {lastUpdated}
            </span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="gap-1.5 text-xs h-8 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </Button>

        {onOpenQuickTask && (
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenQuickTask}
            className="gap-1.5 text-xs h-8 cursor-pointer font-medium"
          >
            <ListTodo className="h-3.5 w-3.5" />
            <span>Create Task</span>
          </Button>
        )}
      </div>
    </div>
  );
}
