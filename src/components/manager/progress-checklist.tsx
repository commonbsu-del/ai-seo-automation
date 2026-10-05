import * as React from "react";
import { Check, Circle } from "lucide-react";
import type { ProgressStepItem } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface ProgressChecklistProps {
  steps: ProgressStepItem[];
  title?: string;
  className?: string;
}

export const ProgressChecklist: React.FC<ProgressChecklistProps> = ({
  steps,
  title = "Analyzing competitor activity...",
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/40 space-y-2 max-w-sm",
        className
      )}
    >
      <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 block">
        {title}
      </span>

      <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-800/60 font-mono text-[11px]">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-2">
            {step.status === "done" && (
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Check className="h-2.5 w-2.5" />
              </span>
            )}
            {step.status === "running" && (
              <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse ml-0.5 mr-1" />
            )}
            {step.status === "pending" && (
              <Circle className="h-3 w-3 text-slate-300 dark:text-slate-600 ml-0.5 mr-0.5" />
            )}

            <span
              className={cn(
                step.status === "done" && "text-slate-700 dark:text-slate-300 font-medium",
                step.status === "running" && "text-blue-600 dark:text-blue-400 font-semibold",
                step.status === "pending" && "text-slate-400 dark:text-slate-500"
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
