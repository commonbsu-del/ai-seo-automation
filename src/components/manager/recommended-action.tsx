import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { RecommendedAction } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface RecommendedActionBlockProps {
  action: RecommendedAction;
  onCreateTask?: (action: RecommendedAction) => void;
  className?: string;
}

export const RecommendedActionBlock: React.FC<RecommendedActionBlockProps> = ({
  action,
  onCreateTask,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-r-xl border-l-2 border-blue-600 bg-slate-50/80 p-3.5 dark:bg-slate-900/40 border border-y-slate-200/80 border-r-slate-200/80 dark:border-y-slate-800 dark:border-r-slate-800 space-y-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Recommended action · {action.priority} Priority
        </span>
        {action.impact && (
          <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
            {action.impact}
          </span>
        )}
      </div>

      <div>
        <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
          {action.title}
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
          {action.description}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-1">
        {onCreateTask && (
          <Button
            variant="primary"
            size="sm"
            className="h-6 px-2.5 text-[11px] font-medium"
            onClick={() => onCreateTask(action)}
            leftIcon={<CheckSquare className="h-3 w-3" />}
          >
            Create Task
          </Button>
        )}

        {action.actionHref && (
          <Link
            href={action.actionHref}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors ml-1"
          >
            <span>View Opportunity</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </div>
  );
};
