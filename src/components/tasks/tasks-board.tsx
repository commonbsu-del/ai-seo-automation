import React from 'react';
import { TaskItem, TaskStatus } from '@/data/mock-tasks';
import { TaskCard } from './task-card';

interface TasksBoardProps {
  tasks: TaskItem[];
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export function TasksBoard({ tasks, onStatusChange }: TasksBoardProps) {
  const columns: {
    status: TaskStatus;
    title: string;
    dotColor: string;
    badgeStyle: string;
  }[] = [
    {
      status: 'To Do',
      title: 'To Do',
      dotColor: 'bg-zinc-400',
      badgeStyle: 'bg-zinc-800 text-zinc-300 border-zinc-700',
    },
    {
      status: 'In Progress',
      title: 'In Progress',
      dotColor: 'bg-blue-400',
      badgeStyle: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    },
    {
      status: 'Blocked',
      title: 'Blocked',
      dotColor: 'bg-rose-400',
      badgeStyle: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    },
    {
      status: 'Completed',
      title: 'Completed',
      dotColor: 'bg-emerald-400',
      badgeStyle: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
  ];

  return (
    <div className="overflow-x-auto pb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 min-w-[760px]">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status);

          return (
            <div
              key={col.status}
              className="flex flex-col rounded-lg border border-[#27272A] bg-[#121214]/60 p-3 min-h-[420px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#27272A]">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                    {col.title}
                  </h3>
                </div>
                <span
                  className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded-full border ${col.badgeStyle}`}
                >
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks Cards Container */}
              <div className="space-y-2.5 flex-1">
                {colTasks.length === 0 ? (
                  <div className="h-28 flex items-center justify-center rounded-md border border-dashed border-[#27272A] p-4 text-center">
                    <span className="text-xs text-[#71717A]">No tasks in {col.title}</span>
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={onStatusChange}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
