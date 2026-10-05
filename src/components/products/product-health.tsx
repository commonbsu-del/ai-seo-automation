import * as React from 'react';
import { cn } from '@/lib/utils';
import { getHealthDescriptor } from '@/data/mock-products';

interface ProductHealthProps {
  score: number | null;
  showBar?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ProductHealth({
  score,
  showBar = true,
  className,
}: ProductHealthProps) {
  const desc = getHealthDescriptor(score);

  if (score === null || score === undefined) {
    return (
      <div className={cn('inline-flex items-center gap-1.5', className)}>
        <span className="text-xs font-mono text-slate-400 dark:text-slate-500">—</span>
        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
          Not Audited
        </span>
      </div>
    );
  }

  return (
    <div className={cn('inline-flex flex-col gap-1', className)}>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
          {score}
        </span>
        <span className={cn('text-[11px] font-medium', desc.colorClass)}>
          {desc.label}
        </span>
      </div>

      {showBar && (
        <div className="h-1 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, Math.max(0, score))}%`,
              backgroundColor: desc.barColor,
            }}
          />
        </div>
      )}
    </div>
  );
}
