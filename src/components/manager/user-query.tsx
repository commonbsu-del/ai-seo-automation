import * as React from "react";
import { cn } from "@/lib/utils";

export interface UserQueryProps {
  content: string;
  timestamp?: string;
  className?: string;
}

export const UserQuery: React.FC<UserQueryProps> = ({
  content,
  timestamp,
  className,
}) => {
  return (
    <div
      className={cn(
        "space-y-1.5 pb-3 border-b border-slate-100 dark:border-slate-800/80",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
          You
        </span>
        {timestamp && (
          <span className="text-[10px] font-mono text-slate-400">
            {timestamp}
          </span>
        )}
      </div>

      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
        {content}
      </p>
    </div>
  );
};
