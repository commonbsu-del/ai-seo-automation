"use client";

import * as React from "react";
import { Sparkles, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface KeywordEmptyStateProps {
  clientName?: string;
  onResearchClick: () => void;
}

export function KeywordEmptyState({
  clientName = "Wexley",
  onResearchClick,
}: KeywordEmptyStateProps) {
  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/40">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 mb-4 shadow-xs">
        <KeyRound className="h-6 w-6" />
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        No keyword research yet
      </h3>

      <p className="mt-1.5 max-w-md text-xs text-slate-500 leading-relaxed dark:text-slate-400">
        Discover, evaluate and monitor keyword opportunities for {clientName}. Research your first topic to uncover high-intent search terms and start tracking rankings.
      </p>

      <div className="mt-5">
        <Button
          onClick={onResearchClick}
          leftIcon={<Sparkles className="h-4 w-4" />}
        >
          Research Keywords
        </Button>
      </div>
    </div>
  );
}
