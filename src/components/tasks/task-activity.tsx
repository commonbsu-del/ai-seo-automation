import React from 'react';
import { History, CheckCircle2, Clock } from 'lucide-react';
import { TaskActivityItem } from '@/data/mock-tasks';

interface TaskActivityProps {
  activity: TaskActivityItem[];
}

export function TaskActivity({ activity }: TaskActivityProps) {
  if (!activity || activity.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 space-y-3">
      <div className="flex items-center gap-2">
        <History className="w-3.5 h-3.5 text-[#A1A1AA]" />
        <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
          Activity History
        </h3>
      </div>

      <div className="space-y-3 relative pl-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-[#27272A]">
        {activity.map((item) => (
          <div key={item.id} className="relative space-y-0.5">
            <span className="absolute -left-4 top-1 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-[#121214]" />
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-medium text-white">{item.actor}</span>
              <span className="text-[#71717A]">•</span>
              <span className="text-[#71717A] flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#71717A]" />
                {item.timestamp}
              </span>
            </div>
            <p className="text-xs text-[#D4D4D8]">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
