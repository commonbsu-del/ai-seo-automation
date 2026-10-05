"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { ConnectionState } from "@/data/mock-integrations";

interface IntegrationStatusBadgeProps {
  status: ConnectionState;
  className?: string;
  size?: "sm" | "md";
}

export function IntegrationStatusBadge({
  status,
  className,
  size = "md",
}: IntegrationStatusBadgeProps) {
  switch (status) {
    case "Connected":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-medium rounded-full border border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
            size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            className
          )}
        >
          <span className="text-[10px] leading-none text-emerald-600 dark:text-emerald-400">●</span>
          <span>Connected</span>
        </span>
      );

    case "Syncing":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-medium rounded-full border border-blue-200/80 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
            size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            className
          )}
        >
          <span className="inline-block animate-spin text-[10px] leading-none text-blue-600 dark:text-blue-400">
            ◌
          </span>
          <span>Syncing</span>
        </span>
      );

    case "Action Required":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-medium rounded-full border border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
            size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            className
          )}
        >
          <span className="font-bold text-[11px] leading-none text-amber-600 dark:text-amber-400">!</span>
          <span>Action Required</span>
        </span>
      );

    case "Error":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-medium rounded-full border border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300",
            size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            className
          )}
        >
          <span className="font-bold text-[11px] leading-none text-rose-600 dark:text-rose-400">!</span>
          <span>Error</span>
        </span>
      );

    case "Disconnected":
    default:
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-medium rounded-full border border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400",
            size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            className
          )}
        >
          <span className="text-[10px] leading-none text-slate-400 dark:text-slate-500">○</span>
          <span>Disconnected</span>
        </span>
      );
  }
}
