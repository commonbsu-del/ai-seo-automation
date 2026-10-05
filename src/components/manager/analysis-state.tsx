"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AnalysisStateProps {
  clientName: string;
  className?: string;
}

const ANALYSIS_PHASES = [
  "Checking ranking telemetry...",
  "Reviewing product signals...",
  "Comparing competitor movement...",
  "Synthesizing actionable recommendation...",
];

export const AnalysisState: React.FC<AnalysisStateProps> = ({
  clientName,
  className,
}) => {
  const [phaseIndex, setPhaseIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % ANALYSIS_PHASES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={cn(
        "flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 py-2",
        className
      )}
    >
      <div className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shrink-0">
        <Sparkles className="h-3 w-3 animate-spin duration-1000 text-blue-500" />
      </div>

      <div className="flex items-center gap-2 font-mono text-[11px]">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Analyzing {clientName} SEO
        </span>
        <span className="text-slate-300 dark:text-slate-700">·</span>
        <span className="text-slate-400 transition-opacity duration-300">
          {ANALYSIS_PHASES[phaseIndex]}
        </span>
      </div>
    </div>
  );
};
