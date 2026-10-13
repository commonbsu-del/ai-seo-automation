"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Calendar } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { DailyPerformancePoint } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export type MetricTab = "clicks" | "impressions" | "users" | "position";
export type TimeRange = "7 Days" | "30 Days" | "3 Months" | "Custom";

export interface PerformanceChartProps {
  data: {
    "7 Days": DailyPerformancePoint[];
    "30 Days": DailyPerformancePoint[];
    "3 Months": DailyPerformancePoint[];
  };
  kpis?: {
    clicks: { value: string; change: string; comparisonText: string };
    impressions: { value: string; change: string; comparisonText: string };
    users: { value: string; change: string; comparisonText: string };
    averagePosition: { value: string; change: string; comparisonText: string };
    conversions: { value: string; change: string; comparisonText: string };
  };
  className?: string;
}

const METRIC_CONFIG: Record<
  MetricTab,
  {
    label: string;
    color: string;
    stroke: string;
    formatter: (val: number) => string;
    unit: string;
    invertAxis?: boolean;
    description: string;
  }
> = {
  clicks: {
    label: "Organic Clicks",
    color: "#2563eb", // blue-600
    stroke: "#1d4ed8",
    formatter: (val: number) => val.toLocaleString(),
    unit: "clicks",
    description: "Search Console verified visits",
  },
  impressions: {
    label: "Impressions",
    color: "#4f46e5", // indigo-600
    stroke: "#4338ca",
    formatter: (val: number) => (val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toString()),
    unit: "impressions",
    description: "Total SERP views",
  },
  users: {
    label: "Organic Users",
    color: "#0284c7", // sky-600
    stroke: "#0369a1",
    formatter: (val: number) => val.toLocaleString(),
    unit: "users",
    description: "GA4 organic sessions",
  },
  position: {
    label: "Average Position",
    color: "#059669", // emerald-600
    stroke: "#047857",
    formatter: (val: number) => `#${val.toFixed(1)}`,
    unit: "rank",
    invertAxis: true,
    description: "Average SERP ranking (Lower is better)",
  },
};

const emptySubscribe = () => () => {};

export const PerformanceChart: React.FC<PerformanceChartProps> = ({ data, kpis, className }) => {
  const [selectedMetric, setSelectedMetric] = React.useState<MetricTab>("clicks");
  const [selectedRange, setSelectedRange] = React.useState<TimeRange>("30 Days");
  const [isCustomDateOpen, setIsCustomDateOpen] = React.useState(false);
  const [customStartDate, setCustomStartDate] = React.useState("2026-09-01");
  const [customEndDate, setCustomEndDate] = React.useState("2026-10-10");
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);

  const metricConfig = METRIC_CONFIG[selectedMetric];

  // Collect and sort all available unique daily performance data points chronologically
  const allPoints = React.useMemo(() => {
    const map = new Map<string, DailyPerformancePoint>();
    const sources = [data["3 Months"] || [], data["30 Days"] || [], data["7 Days"] || []];
    for (const list of sources) {
      for (const pt of list) {
        if (!map.has(pt.date)) {
          map.set(pt.date, pt);
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return da - db;
    });
  }, [data]);

  // Set initial custom date range from actual data points if available
  React.useEffect(() => {
    if (allPoints.length > 0) {
      const firstPt = allPoints[0];
      const lastPt = allPoints[allPoints.length - 1];
      try {
        const dStart = new Date(firstPt.date);
        const dEnd = new Date(lastPt.date);
        if (!isNaN(dStart.getTime())) {
          setCustomStartDate(dStart.toISOString().split("T")[0]);
        }
        if (!isNaN(dEnd.getTime())) {
          setCustomEndDate(dEnd.toISOString().split("T")[0]);
        }
      } catch {
        // keep fallback dates
      }
    }
  }, [allPoints]);

  // Resolve active dataset based on selected range or custom date filter
  const activeDataset: DailyPerformancePoint[] = React.useMemo(() => {
    if (selectedRange === "7 Days") {
      return (data["7 Days"] && data["7 Days"].length > 0) ? data["7 Days"] : allPoints.slice(-7);
    }
    if (selectedRange === "3 Months") {
      return (data["3 Months"] && data["3 Months"].length > 0) ? data["3 Months"] : allPoints.slice(-90);
    }
    if (selectedRange === "Custom") {
      const startMs = customStartDate ? new Date(customStartDate).getTime() : 0;
      const endMs = customEndDate ? new Date(customEndDate).getTime() + 86400000 : Infinity;
      const filtered = allPoints.filter((pt) => {
        const ptMs = new Date(pt.date).getTime();
        return ptMs >= startMs && ptMs <= endMs;
      });
      return filtered.length > 0 ? filtered : allPoints.slice(-30);
    }
    // Default: 30 Days
    return (data["30 Days"] && data["30 Days"].length > 0) ? data["30 Days"] : allPoints.slice(-30);
  }, [data, allPoints, selectedRange, customStartDate, customEndDate]);

  // Dynamically calculate metrics for the active range so data and flow always match
  const activeMetrics = React.useMemo(() => {
    if (!activeDataset || activeDataset.length === 0) {
      return {
        clicks: { value: "0", change: "—", changeType: "neutral" as const },
        impressions: { value: "0", change: "—", changeType: "neutral" as const },
        users: { value: "0", change: "—", changeType: "neutral" as const },
        position: { value: "—", change: "—", changeType: "neutral" as const },
      };
    }

    const totalClicks = activeDataset.reduce((sum, d) => sum + (d.clicks || 0), 0);
    const totalImpressions = activeDataset.reduce((sum, d) => sum + (d.impressions || 0), 0);
    const totalUsers = activeDataset.reduce((sum, d) => sum + (d.users || 0), 0);
    const posPoints = activeDataset.filter((d) => d.position > 0);
    const avgPos =
      posPoints.length > 0
        ? posPoints.reduce((sum, d) => sum + d.position, 0) / posPoints.length
        : null;

    // Split dataset into previous half vs current half for trend calculation
    const half = Math.floor(activeDataset.length / 2);
    let clickChange = "—";
    let clickType: "positive" | "negative" | "neutral" = "neutral";
    let impChange = "—";
    let impType: "positive" | "negative" | "neutral" = "neutral";
    let userChange = "—";
    let userType: "positive" | "negative" | "neutral" = "neutral";
    let posChange = "—";
    let posType: "positive" | "negative" | "neutral" = "neutral";

    if (half > 0) {
      const prevHalf = activeDataset.slice(0, half);
      const currHalf = activeDataset.slice(half);

      const pClicks = prevHalf.reduce((sum, d) => sum + (d.clicks || 0), 0);
      const cClicks = currHalf.reduce((sum, d) => sum + (d.clicks || 0), 0);
      if (pClicks > 0) {
        const pct = Math.round(((cClicks - pClicks) / pClicks) * 100);
        clickChange = `${pct > 0 ? "+" : ""}${pct}%`;
        clickType = pct > 0 ? "positive" : pct < 0 ? "negative" : "neutral";
      }

      const pImp = prevHalf.reduce((sum, d) => sum + (d.impressions || 0), 0);
      const cImp = currHalf.reduce((sum, d) => sum + (d.impressions || 0), 0);
      if (pImp > 0) {
        const pct = Math.round(((cImp - pImp) / pImp) * 100);
        impChange = `${pct > 0 ? "+" : ""}${pct}%`;
        impType = pct > 0 ? "positive" : pct < 0 ? "negative" : "neutral";
      }

      const pUsers = prevHalf.reduce((sum, d) => sum + (d.users || 0), 0);
      const cUsers = currHalf.reduce((sum, d) => sum + (d.users || 0), 0);
      if (pUsers > 0) {
        const pct = Math.round(((cUsers - pUsers) / pUsers) * 100);
        userChange = `${pct > 0 ? "+" : ""}${pct}%`;
        userType = pct > 0 ? "positive" : pct < 0 ? "negative" : "neutral";
      }

      const prevPosPoints = prevHalf.filter((d) => d.position > 0);
      const currPosPoints = currHalf.filter((d) => d.position > 0);
      if (prevPosPoints.length > 0 && currPosPoints.length > 0) {
        const pAvg = prevPosPoints.reduce((sum, d) => sum + d.position, 0) / prevPosPoints.length;
        const cAvg = currPosPoints.reduce((sum, d) => sum + d.position, 0) / currPosPoints.length;
        const diff = Number((pAvg - cAvg).toFixed(1)); // rank decrease is improvement
        if (diff !== 0) {
          posChange = `${diff > 0 ? "↑ " : "↓ "}${Math.abs(diff)} ${diff > 0 ? "improved" : "declined"}`;
          posType = diff > 0 ? "positive" : "negative";
        }
      }
    }

    return {
      clicks: {
        value: totalClicks.toLocaleString(),
        change: clickChange,
        changeType: clickType,
      },
      impressions: {
        value: totalImpressions >= 1000 ? `${(totalImpressions / 1000).toFixed(1)}k` : totalImpressions.toLocaleString(),
        change: impChange,
        changeType: impType,
      },
      users: {
        value: totalUsers.toLocaleString(),
        change: userChange,
        changeType: userType,
      },
      position: {
        value: avgPos !== null ? `#${avgPos.toFixed(1)}` : "—",
        change: posChange,
        changeType: posType,
      },
    };
  }, [activeDataset]);

  // Compute stats for the current view
  const currentTotal = React.useMemo(() => {
    if (activeDataset.length === 0) return "—";
    if (selectedMetric === "position") {
      const avg =
        activeDataset.reduce((acc, curr) => acc + curr.position, 0) /
        (activeDataset.length || 1);
      return `#${avg.toFixed(1)}`;
    }
    const total = activeDataset.reduce((acc, curr) => acc + curr[selectedMetric], 0);
    return metricConfig.formatter(total);
  }, [activeDataset, selectedMetric, metricConfig]);

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              Organic Performance
            </CardTitle>
            <span className="hidden sm:inline-flex rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              GSC + GA4 Integrated
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            Search visibility and organic traffic trends for currently selected workspace.
          </CardDescription>
        </div>

        {/* Time range selector buttons */}
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200/70 dark:border-slate-700/60 text-xs">
          {(["7 Days", "30 Days", "3 Months"] as TimeRange[]).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setSelectedRange(range)}
              className={cn(
                "rounded px-2.5 py-1 text-xs font-medium transition-all",
                selectedRange === range
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white font-semibold"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              {range}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsCustomDateOpen(true)}
            className={cn(
              "inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-all",
              selectedRange === "Custom"
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white font-semibold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            )}
          >
            <Calendar className="h-3 w-3" />
            <span>Custom</span>
          </button>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Metric Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(["clicks", "impressions", "users", "position"] as MetricTab[]).map((tab) => {
            const config = METRIC_CONFIG[tab];
            const isActive = selectedMetric === tab;
            const tabMetric = activeMetrics[tab];

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedMetric(tab)}
                className={cn(
                  "flex flex-col items-start p-3 rounded-xl border text-left transition-all cursor-pointer",
                  isActive
                    ? "border-blue-600 bg-blue-50/50 shadow-xs dark:border-blue-500 dark:bg-blue-950/20"
                    : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60"
                )}
              >
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {config.label}
                </span>
                <span
                  className={cn(
                    "text-lg font-bold font-mono mt-0.5 leading-none",
                    isActive ? "text-blue-700 dark:text-blue-400" : "text-slate-900 dark:text-white"
                  )}
                >
                  {tabMetric.value}
                </span>
                <span
                  className={cn(
                    "text-[10px] mt-1 font-medium",
                    tabMetric.changeType === "positive"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : tabMetric.changeType === "negative"
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-slate-400"
                  )}
                >
                  {tabMetric.change}
                </span>
              </button>
            );
          })}
        </div>

        {/* Chart Visualization Area */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex items-center justify-between pb-3 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: metricConfig.color }}
              />
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {metricConfig.label} Trend
              </span>
              <span className="text-[11px] text-slate-400">
                ({selectedRange} • {activeDataset.length} data points)
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
              <span>Period Total:</span>
              <span className="font-bold text-slate-900 dark:text-white">{currentTotal}</span>
            </div>
          </div>

          <div className="h-64 w-full">
            {mounted ? (
              activeDataset.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center p-6 text-slate-400">
                  <p className="text-xs font-medium">No performance data points recorded for this range.</p>
                  <p className="text-[11px] text-slate-400 mt-1">Connect search data feeds to visualize daily performance curves.</p>
                </div>
              ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={activeDataset}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={metricConfig.color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={metricConfig.color} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                    opacity={0.6}
                  />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    dy={5}
                  />
                  <YAxis
                    reversed={metricConfig.invertAxis} // Inverted Y-axis for Average Position!
                    domain={metricConfig.invertAxis ? [1, 20] : ["auto", "auto"]}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    tickFormatter={metricConfig.formatter}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        return (
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-lg text-xs dark:border-slate-800 dark:bg-slate-900">
                            <p className="font-medium text-slate-500 text-[10px] uppercase tracking-wider">
                              {label}
                            </p>
                            <p className="mt-1 font-bold text-slate-900 dark:text-white font-mono text-sm">
                              {metricConfig.label}: {metricConfig.formatter(val)}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {metricConfig.description}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke={metricConfig.stroke}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#metricGradient)"
                    activeDot={{ r: 5, fill: metricConfig.stroke }}
                  />
                </AreaChart>
              </ResponsiveContainer>
              )
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-100/50 rounded-lg animate-pulse dark:bg-slate-800/40">
                <span className="text-xs text-slate-400">Loading chart telemetry...</span>
              </div>
            )}
          </div>

          {/* Average Position Explainer Callout */}
          {selectedMetric === "position" && (
            <div className="mt-3 flex items-center justify-between rounded-lg bg-emerald-50/70 p-2.5 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-900/50">
              <span className="font-medium">
                Inverted Axis Active: Position #1 represents the highest SERP visibility rank. Upward movement indicates ranking improvement.
              </span>
              <span className="font-mono text-[10px] font-bold">1st Page = Pos 1–10</span>
            </div>
          )}
        </div>
      </CardContent>

      {/* Custom Date Range Popover Dialog */}
      <Dialog open={isCustomDateOpen} onOpenChange={setIsCustomDateOpen}>
        <DialogContent title="Custom Date Range">
          <DialogHeader>
            <DialogTitle>Select Custom Date Range</DialogTitle>
            <DialogDescription>
              Filter Search Console and Analytics trend metrics for a specific date window.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Start Date
              </label>
              <Input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="mt-1 font-mono text-xs"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                End Date
              </label>
              <Input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="mt-1 font-mono text-xs"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsCustomDateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedRange("Custom");
                setIsCustomDateOpen(false);
              }}
            >
              Apply Range
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};
