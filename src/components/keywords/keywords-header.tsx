"use client";

import * as React from "react";
import { Sparkles, Download, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export interface KeywordsHeaderProps {
  clientName?: string;
  lastAnalyzed?: string;
  onOpenResearch: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  simulationState?: "normal" | "loading" | "empty" | "error";
  onSimulationStateChange?: (state: "normal" | "loading" | "empty" | "error") => void;
}

export function KeywordsHeader({
  clientName = "Wexley",
  lastAnalyzed = "Today, 9:40 AM",
  onOpenResearch,
  onRefresh,
  isRefreshing = false,
  simulationState = "normal",
  onSimulationStateChange,
}: KeywordsHeaderProps) {
  const { showToast } = useToast();

  const handleExport = () => {
    showToast({
      title: "Export Queued",
      description: "Generating complete keyword intelligence CSV export...",
      type: "info",
    });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Keywords
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Clock className="h-3 w-3 text-slate-400" />
            Last analyzed: {lastAnalyzed}
          </span>
        </div>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Discover, evaluate and monitor keyword opportunities for{" "}
          <strong className="font-semibold text-slate-700 dark:text-slate-200">
            {clientName}
          </strong>
          .
        </p>
      </div>

      {/* Header Actions */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {/* Simulation State Selector for review testing */}
        {onSimulationStateChange && (
          <div className="flex items-center gap-1.5 mr-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              Preview:
            </span>
            <select
              value={simulationState}
              onChange={(e) =>
                onSimulationStateChange(
                  e.target.value as "normal" | "loading" | "empty" | "error"
                )
              }
              aria-label="Review test state"
              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="normal">Normal (Live)</option>
              <option value="loading">Loading State</option>
              <option value="empty">Empty State</option>
              <option value="error">Error State</option>
            </select>
          </div>
        )}

        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="h-8"
            leftIcon={
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-blue-600" : ""}`}
              />
            }
          >
            Refresh
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="h-8"
          leftIcon={<Download className="h-3.5 w-3.5" />}
        >
          Export
        </Button>

        <Button
          size="sm"
          onClick={onOpenResearch}
          className="h-8 shadow-xs"
          leftIcon={<Sparkles className="h-3.5 w-3.5" />}
        >
          Research Keywords
        </Button>
      </div>
    </div>
  );
}
