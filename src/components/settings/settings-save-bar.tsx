"use client";

import * as React from "react";
import { AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SettingsSaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
}

export function SettingsSaveBar({
  isDirty,
  isSaving,
  onSave,
  onCancel,
}: SettingsSaveBarProps) {
  if (!isDirty) return null;

  return (
    <div className="sticky bottom-4 z-40 animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 rounded-xl border border-amber-200 bg-white/95 p-3.5 shadow-lg backdrop-blur-md dark:border-amber-900/60 dark:bg-slate-900/95 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Unsaved changes
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              You have modified configuration settings for this client.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onSave}
            isLoading={isSaving}
            className="gap-1.5"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Save Changes</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
