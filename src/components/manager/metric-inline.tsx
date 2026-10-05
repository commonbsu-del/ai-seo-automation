import * as React from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MetricInlineProps {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export const MetricInline: React.FC<MetricInlineProps> = ({
  label,
  value,
  change,
  trend,
  className,
}) => {
  return (
    <div
      className={cn(
        "inline-flex flex-col rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/40",
        className
      )}
    >
      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <div className="flex items-baseline gap-1.5 mt-0.5">
        <span className="font-mono text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          {value}
        </span>
        {change && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-mono text-[11px] font-medium",
              trend === "up" && "text-emerald-600 dark:text-emerald-400",
              trend === "down" && "text-red-600 dark:text-red-400",
              trend === "neutral" && "text-slate-500"
            )}
          >
            {trend === "up" && <ArrowUp className="h-2.5 w-2.5" />}
            {trend === "down" && <ArrowDown className="h-2.5 w-2.5" />}
            {trend === "neutral" && <Minus className="h-2.5 w-2.5" />}
            {change}
          </span>
        )}
      </div>
    </div>
  );
};
