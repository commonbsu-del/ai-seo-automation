import * as React from "react";
import { History, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ManagerHeaderProps {
  clientName: string;
  onOpenHistory: () => void;
  onNewConversation: () => void;
  className?: string;
}

export const ManagerHeader: React.FC<ManagerHeaderProps> = ({
  clientName,
  onOpenHistory,
  onNewConversation,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800",
        className
      )}
    >
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            SEO Manager
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Ask questions, investigate changes and discover opportunities across{" "}
          <strong className="text-slate-700 dark:text-slate-300 font-semibold">
            {clientName}
          </strong>
          &apos;s SEO.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-3 text-xs font-medium"
          onClick={onOpenHistory}
          leftIcon={<History className="h-3.5 w-3.5 text-slate-400" />}
        >
          History
        </Button>

        <Button
          variant="primary"
          size="sm"
          className="h-8 px-3 text-xs font-medium"
          onClick={onNewConversation}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          New
        </Button>
      </div>
    </div>
  );
};
