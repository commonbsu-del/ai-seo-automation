import * as React from "react";
import { cn } from "@/lib/utils";

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 animate-pulse",
        className
      )}
    >
      <div className="h-3.5 w-1/3 rounded-sm bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 h-7 w-1/2 rounded-sm bg-slate-200 dark:bg-slate-800" />
      <div className="mt-3 h-3 w-1/4 rounded-sm bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 4,
  className,
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 animate-pulse",
        className
      )}
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center justify-between py-3.5">
            {Array.from({ length: columns }).map((_, c) => (
              <div
                key={c}
                className="h-3.5 rounded bg-slate-200/80 dark:bg-slate-800"
                style={{ width: `${Math.max(40, 70 - c * 10)}px` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-6 animate-pulse", className)}>
      <div className="flex items-center justify-between border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="space-y-2">
          <div className="h-6 w-48 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3.5 w-72 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="h-9 w-28 rounded-md bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>

      <TableSkeleton rows={6} columns={5} />
    </div>
  );
}
