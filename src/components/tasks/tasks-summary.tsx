import React from 'react';
import { TaskStatus } from '@/data/mock-tasks';

export type TaskSummaryFilter = 'all' | TaskStatus | 'overdue';

interface TasksSummaryProps {
  total: number;
  todo: number;
  inProgress: number;
  overdue: number;
  completed: number;
  activeFilter?: TaskSummaryFilter;
  onSelectFilter?: (filter: TaskSummaryFilter) => void;
}

export function TasksSummary({
  total,
  todo,
  inProgress,
  overdue,
  completed,
  activeFilter = 'all',
  onSelectFilter,
}: TasksSummaryProps) {
  const cards: {
    key: TaskSummaryFilter;
    label: string;
    value: number;
    colorClass: string;
    hoverBorder: string;
  }[] = [
    {
      key: 'all',
      label: 'Total',
      value: total,
      colorClass: 'text-white',
      hoverBorder: 'hover:border-zinc-500',
    },
    {
      key: 'To Do',
      label: 'To Do',
      value: todo,
      colorClass: 'text-[#D4D4D8]',
      hoverBorder: 'hover:border-zinc-400',
    },
    {
      key: 'In Progress',
      label: 'In Progress',
      value: inProgress,
      colorClass: 'text-blue-400',
      hoverBorder: 'hover:border-blue-500/50',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      value: overdue,
      colorClass: 'text-rose-400',
      hoverBorder: 'hover:border-rose-500/50',
    },
    {
      key: 'Completed',
      label: 'Completed',
      value: completed,
      colorClass: 'text-emerald-400',
      hoverBorder: 'hover:border-emerald-500/50',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
      {cards.map((card) => {
        const isActive = activeFilter === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter?.(card.key)}
            className={`flex flex-col text-left p-3 rounded-lg border bg-[#121214] transition-all cursor-pointer ${
              isActive
                ? 'border-emerald-500/60 ring-1 ring-emerald-500/30'
                : `border-[#27272A] ${card.hoverBorder}`
            }`}
          >
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
              {card.label}
            </span>
            <div className="flex items-baseline justify-between mt-1">
              <span className={`text-xl font-bold font-mono ${card.colorClass}`}>
                {card.value}
              </span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
