'use client';

import * as React from 'react';
import { ArrowUpRight, ArrowDownRight, PlusCircle, AlertOctagon } from 'lucide-react';
import type { RecentMovementItem } from '@/data/mock-rankings';

interface RecentMovementProps {
  movements: RecentMovementItem[];
}

export function RecentMovement({ movements }: RecentMovementProps) {
  if (!movements || movements.length === 0) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/30 p-3 text-center">
        <p className="text-xs text-slate-500">No recent movement events recorded.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recent Movement
        </h4>
        <span className="text-[11px] text-slate-500">Last checks</span>
      </div>

      <div className="relative border-l border-slate-800/80 ml-2 pl-3 space-y-3">
        {movements.map((item, idx) => {
          let changeBadge = (
            <span className="text-[11px] font-mono text-slate-400">No change</span>
          );
          let dotBg = 'bg-slate-700';

          if (item.type === 'new') {
            changeBadge = (
              <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <PlusCircle className="h-3 w-3" /> New
              </span>
            );
            dotBg = 'bg-blue-500';
          } else if (item.type === 'dropped') {
            changeBadge = (
              <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <AlertOctagon className="h-3 w-3" /> Dropped Out
              </span>
            );
            dotBg = 'bg-amber-500';
          } else if (item.type === 'up') {
            changeBadge = (
              <span className="inline-flex items-center gap-0.5 font-mono text-xs font-medium text-emerald-400">
                <ArrowUpRight className="h-3 w-3" /> {item.changeText}
              </span>
            );
            dotBg = 'bg-emerald-500';
          } else if (item.type === 'down') {
            changeBadge = (
              <span className="inline-flex items-center gap-0.5 font-mono text-xs font-medium text-rose-400">
                <ArrowDownRight className="h-3 w-3" /> {item.changeText}
              </span>
            );
            dotBg = 'bg-rose-500';
          }

          return (
            <div key={`${item.date}-${idx}`} className="relative flex items-center justify-between text-xs">
              {/* Timeline marker */}
              <div
                className={`absolute -left-[17px] h-2 w-2 rounded-full ring-4 ring-slate-950 ${dotBg}`}
              />

              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-medium text-[11px] min-w-[50px]">
                  {item.date}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-200">
                  {item.position !== null ? `#${item.position}` : '—'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {changeBadge}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
