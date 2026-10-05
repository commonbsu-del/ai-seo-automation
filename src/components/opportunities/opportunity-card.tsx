'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OpportunityPriorityBadge } from './opportunity-priority-badge';
import type { OpportunityItem } from '@/data/mock-opportunities';

export interface OpportunityCardProps {
  item: OpportunityItem;
  onOpenCreateTask: (item: OpportunityItem) => void;
}

export function OpportunityCard({ item, onOpenCreateTask }: OpportunityCardProps) {
  return (
    <div className="rounded-lg border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
      <div>
        {/* Header: Priority + Type */}
        <div className="flex items-center justify-between gap-2">
          <OpportunityPriorityBadge priority={item.priority} />
          <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
            {item.type}
          </span>
        </div>

        {/* Title */}
        <div className="mt-2.5">
          <Link
            href={`/opportunities/${item.id}`}
            className="group inline-flex items-start gap-1 font-semibold text-xs text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <span>{item.title}</span>
            <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-60 transition-opacity text-slate-400 shrink-0 mt-0.5" />
          </Link>
          {item.subtitle && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
              {item.subtitle}
            </p>
          )}
        </div>

        {/* Key Info grid */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block">Potential</span>
            <span className="font-mono font-medium text-slate-900 dark:text-slate-200 text-xs truncate block">
              {item.potential}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Source</span>
            <span className="text-slate-600 dark:text-slate-400 text-[11px] truncate block">
              {item.sourceAgent}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
        <span className="text-[10px] text-slate-400 font-mono">
          {item.updatedAt}
        </span>

        <div className="flex items-center gap-1.5">
          <Link href={`/opportunities/${item.id}`}>
            <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-slate-600 dark:text-slate-300 cursor-pointer">
              View
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenCreateTask(item)}
            className="h-7 text-xs px-2 gap-1 text-blue-600 dark:text-blue-400 border-blue-500/30 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 cursor-pointer"
          >
            <ListTodo className="h-3 w-3" />
            <span>Task</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
