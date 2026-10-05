import * as React from "react";
import { TrendingUp, TrendingDown, Minus, HelpCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";

export interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  comparisonText?: string;
  icon?: LucideIcon;
  tooltip?: string;
  isLoading?: boolean;
  onClick?: () => void;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeType = "neutral",
  comparisonText = "vs previous period",
  icon: Icon,
  tooltip,
  isLoading = false,
  onClick,
  className,
}) => {
  if (isLoading) {
    return (
      <div
        className={cn(
          "rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 animate-pulse",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-24 rounded-sm bg-slate-200 dark:bg-slate-800" />
          <div className="h-7 w-7 rounded-md bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="mt-4 h-7 w-28 rounded-sm bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 flex items-center gap-2">
          <div className="h-3.5 w-14 rounded-sm bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-20 rounded-sm bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        "group relative rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900",
        onClick &&
          "cursor-pointer hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700 active:scale-[0.99]",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </span>
          {tooltip && (
            <Tooltip content={tooltip} side="top">
              <span className="cursor-help text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
                <HelpCircle className="h-3.5 w-3.5" />
              </span>
            </Tooltip>
          )}
        </div>
        {Icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 font-mono">
          {value}
        </span>
      </div>

      {(change || comparisonText) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          {change && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium px-1.5 py-0.5 rounded-sm",
                changeType === "positive" &&
                  "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
                changeType === "negative" &&
                  "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
                changeType === "neutral" &&
                  "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              )}
            >
              {changeType === "positive" && <TrendingUp className="h-3 w-3 stroke-[2.5]" />}
              {changeType === "negative" && <TrendingDown className="h-3 w-3 stroke-[2.5]" />}
              {changeType === "neutral" && <Minus className="h-3 w-3" />}
              {change}
            </span>
          )}
          {comparisonText && (
            <span className="text-slate-500 dark:text-slate-400">{comparisonText}</span>
          )}
        </div>
      )}
    </div>
  );
};
