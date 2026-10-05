import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  RECENT_CONTEXT_SHORTCUTS,
  SUGGESTED_PROMPTS,
} from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface ManagerEmptyStateProps {
  clientName: string;
  onSendMessage: (text: string) => void;
  className?: string;
}

export const ManagerEmptyState: React.FC<ManagerEmptyStateProps> = ({
  clientName,
  onSendMessage,
  className,
}) => {
  return (
    <div
      className={cn(
        "w-full max-w-[930px] mx-auto py-8 sm:py-16 space-y-8 text-center",
        className
      )}
    >
      <div className="space-y-1.5">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          What do you want to investigate?
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Ask anything about <strong className="text-slate-700 dark:text-slate-300 font-semibold">{clientName}</strong>&apos;s organic search visibility, keywords, products, or competitors.
        </p>
      </div>

      {/* Suggested Command Rows / Chips */}
      <div className="space-y-2.5 text-left pt-2">
        <span className="text-[11px] font-mono font-medium text-slate-400 uppercase tracking-wider block px-1">
          Suggested
        </span>

        <div className="flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSendMessage(item.prompt)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800/60 shadow-2xs transition-all cursor-pointer"
            >
              <ArrowUpRight className="h-3 w-3 text-slate-400" />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Context Shortcuts */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 text-left space-y-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block px-1">
          Recent context
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {RECENT_CONTEXT_SHORTCUTS.map((ctx, idx) => (
            <Link
              key={idx}
              href={ctx.href}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 px-2 py-1 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 transition-colors"
            >
              <span className="font-medium text-slate-700 dark:text-slate-300">{ctx.label}</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-400">{ctx.count}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
