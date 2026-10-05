"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  ImageIcon,
  Swords,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DashboardAlert } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export interface ImportantAlertsPanelProps {
  alerts: DashboardAlert[];
  className?: string;
}

export const ImportantAlertsPanel: React.FC<ImportantAlertsPanelProps> = ({
  alerts,
  className,
}) => {
  const getAlertIcon = (severity: DashboardAlert["severity"], entity: string) => {
    if (entity === "Ranking Drop") {
      return <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />;
    }
    if (entity === "Ranking Gain") {
      return <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    }
    if (entity === "Product SEO") {
      return <ImageIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    }
    if (entity === "Competitor") {
      return <Swords className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    }
    switch (severity) {
      case "critical":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      default:
        return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getSeverityBadge = (severity: DashboardAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return <Badge variant="danger" className="text-[10px] uppercase">Critical</Badge>;
      case "warning":
        return <Badge variant="warning" className="text-[10px] uppercase">Warning</Badge>;
      case "success":
        return <Badge variant="success" className="text-[10px] uppercase">Resolved</Badge>;
      default:
        return <Badge variant="info" className="text-[10px] uppercase">Info</Badge>;
    }
  };

  return (
    <Card className={cn("w-full flex flex-col justify-between", className)}>
      <CardHeader className="flex flex-row items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              Important Alerts
            </CardTitle>
            <span className="rounded-full bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 font-mono text-xs px-2 py-0.5 font-bold">
              {alerts.length} Active
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            Highest priority SERP drops, product issues, and competitor anomalies.
          </CardDescription>
        </div>

        <Link href="/manager">
          <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" rightIcon={<ArrowRight className="h-3 w-3" />}>
            View All Alerts
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="pt-4 divide-y divide-slate-100 dark:divide-slate-800">
        {alerts.slice(0, 4).map((alert) => (
          <div
            key={alert.id}
            className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
          >
            <div className="flex items-start gap-2.5">
              <div
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                  alert.severity === "critical"
                    ? "bg-red-50 text-red-600 border-red-200/60 dark:bg-red-950/40 dark:border-red-900/50"
                    : alert.severity === "warning"
                    ? "bg-amber-50 text-amber-600 border-amber-200/60 dark:bg-amber-950/40 dark:border-amber-900/50"
                    : "bg-emerald-50 text-emerald-600 border-emerald-200/60 dark:bg-emerald-950/40 dark:border-emerald-900/50"
                )}
              >
                {getAlertIcon(alert.severity, alert.entity)}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {getSeverityBadge(alert.severity)}
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                    {alert.entity}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400 font-mono ml-1">
                    <Clock className="h-3 w-3" />
                    <span>{alert.timestamp}</span>
                  </span>
                </div>

                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                  {alert.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {alert.description}
                </p>
              </div>
            </div>

            <div className="self-end sm:self-center shrink-0">
              <Link href={alert.actionHref}>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs px-2.5 group-hover:border-slate-300"
                >
                  {alert.actionText}
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
