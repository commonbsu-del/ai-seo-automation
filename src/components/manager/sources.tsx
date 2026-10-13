import * as React from "react";
import { ChevronDown, ChevronUp, Database } from "lucide-react";
import type { ManagerSource } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface SourcesProps {
  sources: ManagerSource[];
  className?: string;
}

export const Sources: React.FC<SourcesProps> = ({ sources, className }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className={cn("pt-1", className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
      >
        <Database className="h-3 w-3 text-slate-400" />
        <span>Sources · {sources.length}</span>
        {isOpen ? (
          <ChevronUp className="h-3 w-3 text-slate-400" />
        ) : (
          <ChevronDown className="h-3 w-3 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="mt-2 pl-3 border-l-2 border-slate-200 dark:border-slate-800 space-y-1 py-0.5">
          {sources.map((src) => (
            <div
              key={src.id}
              className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300"
            >
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {src.name}
              </span>
              {src.freshness && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="font-mono text-slate-400">{src.freshness}</span>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
