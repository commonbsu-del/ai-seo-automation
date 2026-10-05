"use client";

import * as React from "react";
import { RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IntegrationsHeaderProps {
  clientName: string;
  connectedCount: number;
  totalClientSources: number;
  onSyncAll: () => void;
  isSyncingAll?: boolean;
}

export function IntegrationsHeader({
  clientName,
  connectedCount,
  totalClientSources,
  onSyncAll,
  isSyncingAll = false,
}: IntegrationsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-5 dark:border-slate-800">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
            Integrations
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            {connectedCount} of {totalClientSources} client sources connected
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
          Manage SEO data sources and platform connections for{" "}
          <span className="font-medium text-slate-700 dark:text-slate-200">{clientName}</span>.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onSyncAll}
          disabled={isSyncingAll}
          className="gap-2 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isSyncingAll ? "animate-spin text-blue-600" : ""}`} />
          <span>{isSyncingAll ? "Syncing Sources..." : "Sync All"}</span>
        </Button>
      </div>
    </div>
  );
}
