"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, RefreshCw, Server } from "lucide-react";

interface IntegrationSummaryProps {
  connectedCount: number;
  actionRequiredCount: number;
  syncingCount: number;
  platformManagedCount: number;
}

export function IntegrationSummary({
  connectedCount,
  actionRequiredCount,
  syncingCount,
  platformManagedCount,
}: IntegrationSummaryProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 rounded-lg border border-slate-200/80 bg-white p-2.5 sm:px-4 sm:py-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      {/* Connected */}
      <div className="flex items-center gap-2 pr-3 sm:pr-4 border-r border-slate-100 dark:border-slate-800">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {connectedCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">Connected</span>
        </div>
      </div>

      {/* Action Required */}
      <div className="flex items-center gap-2 pr-3 sm:pr-4 border-r border-slate-100 dark:border-slate-800">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {actionRequiredCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">Action Required</span>
        </div>
      </div>

      {/* Syncing */}
      <div className="flex items-center gap-2 pr-3 sm:pr-4 border-r border-slate-100 dark:border-slate-800">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
          <RefreshCw className={`h-3.5 w-3.5 ${syncingCount > 0 ? "animate-spin" : ""}`} />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {syncingCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">Syncing</span>
        </div>
      </div>

      {/* Platform Managed */}
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          <Server className="h-3.5 w-3.5" />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {platformManagedCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">Platform Managed</span>
        </div>
      </div>
    </div>
  );
}
