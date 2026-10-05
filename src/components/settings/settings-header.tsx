"use client";

import * as React from "react";
import { Sliders, AlertCircle } from "lucide-react";

interface SettingsHeaderProps {
  clientName: string;
  isDirty?: boolean;
}

export function SettingsHeader({ clientName, isDirty = false }: SettingsHeaderProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-5 dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
            Settings
          </h1>
          {isDirty && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
              <AlertCircle className="h-3 w-3" />
              Unsaved changes
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
          Configure workspace, SEO monitoring and notification preferences for{" "}
          <span className="font-medium text-slate-700 dark:text-slate-200">{clientName}</span>.
        </p>
      </div>
    </div>
  );
}
