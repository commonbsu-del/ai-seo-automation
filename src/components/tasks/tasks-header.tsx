import React from 'react';
import { Plus, Download, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TasksHeaderProps {
  clientName?: string;
  onNewTask: () => void;
  onExport?: () => void;
}

export function TasksHeader({ clientName = 'Wexley', onNewTask, onExport }: TasksHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold tracking-tight text-white">Tasks</h1>
          <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {clientName}
          </span>
        </div>
        <p className="text-xs text-[#A1A1AA] mt-1">
          Plan, assign and track SEO work for {clientName}.
        </p>
        <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] mt-1.5">
          <Clock className="w-3 h-3 text-[#71717A]" />
          <span>Last updated: Today, 12:10 PM</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            className="gap-1.5 text-xs h-8 border-[#27272A] bg-[#121214] text-[#D4D4D8] hover:bg-[#18181B] hover:text-white"
          >
            <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Export</span>
          </Button>
        )}

        <Button
          variant="primary"
          size="sm"
          onClick={onNewTask}
          className="gap-1.5 text-xs h-8 font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Task</span>
        </Button>
      </div>
    </div>
  );
}
