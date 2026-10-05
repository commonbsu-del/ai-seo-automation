import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";

export interface ChartCardProps {
  title: string;
  description?: string;
  periodSelector?: boolean;
  periods?: string[];
  selectedPeriod?: string;
  onPeriodChange?: (period: string) => void;
  actions?: React.ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  children?: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  description,
  periodSelector = true,
  periods = ["7 Days", "30 Days", "90 Days", "12 Months"],
  selectedPeriod = "30 Days",
  onPeriodChange,
  actions,
  isLoading = false,
  isEmpty = false,
  emptyMessage = "No trend data available for this range.",
  children,
  className,
}) => {
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          {description && (
            <CardDescription className="mt-1">{description}</CardDescription>
          )}
        </div>
        <div className="flex items-center gap-2">
          {periodSelector && (
            <div className="w-28">
              <Select
                value={selectedPeriod}
                onChange={(e) => onPeriodChange?.(e.target.value)}
                className="h-8 text-xs py-1"
              >
                {periods.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
          )}
          {actions}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex h-56 w-full items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800/40 animate-pulse">
            <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        ) : isEmpty ? (
          <div className="flex h-56 w-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-800">
            {emptyMessage}
          </div>
        ) : children ? (
          children
        ) : (
          // Default professional CSS preview chart visualization
          <div className="relative flex h-52 w-full flex-col justify-end rounded-lg bg-slate-50/50 p-4 border border-slate-100 dark:bg-slate-800/20 dark:border-slate-800">
            <div className="flex h-36 items-end gap-2 sm:gap-3 justify-between">
              {[42, 68, 55, 78, 62, 85, 92, 74, 88, 95, 80, 100].map((height, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <div
                    style={{ height: `${height}%` }}
                    className="w-full rounded-xs bg-blue-600/80 transition-all group-hover:bg-blue-600 dark:bg-blue-500/80"
                  />
                  <span className="text-[10px] text-slate-400 font-mono">
                    W{i + 1}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 text-[11px] text-slate-500 dark:border-slate-800">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-blue-600" />
                Rankings Growth (Avg Position Movement)
              </span>
              <span className="font-mono text-slate-400">Preview Visualization</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
