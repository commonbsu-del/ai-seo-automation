import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusType =
  | "Connected"
  | "Disconnected"
  | "Active"
  | "Pending"
  | "Completed"
  | "Failed"
  | "Running";

export interface StatusIndicatorProps {
  status: StatusType;
  label?: string;
  className?: string;
  showDotOnly?: boolean;
}

const statusConfig: Record<
  StatusType,
  { dot: string; pulse?: boolean; text: string; bg: string }
> = {
  Active: {
    dot: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  Connected: {
    dot: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  Completed: {
    dot: "bg-blue-500",
    text: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-950/40",
  },
  Running: {
    dot: "bg-indigo-500",
    pulse: true,
    text: "text-indigo-700 dark:text-indigo-300",
    bg: "bg-indigo-50 dark:bg-indigo-950/40",
  },
  Pending: {
    dot: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-950/40",
  },
  Failed: {
    dot: "bg-red-500",
    text: "text-red-700 dark:text-red-300",
    bg: "bg-red-50 dark:bg-red-950/40",
  },
  Disconnected: {
    dot: "bg-slate-400",
    text: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800",
  },
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  className,
  showDotOnly = false,
}) => {
  const config = statusConfig[status] || statusConfig.Disconnected;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        !showDotOnly && "rounded-full px-2 py-0.5 border border-transparent",
        !showDotOnly && config.bg,
        config.text,
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {config.pulse && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              config.dot
            )}
          />
        )}
        <span className={cn("relative inline-flex h-2 w-2 rounded-full", config.dot)} />
      </span>
      {!showDotOnly && <span>{label || status}</span>}
    </span>
  );
};
