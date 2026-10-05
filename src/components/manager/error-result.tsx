import * as React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorResultProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorResult: React.FC<ErrorResultProps> = ({
  message = "Ranking data could not be retrieved.",
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-red-200/80 bg-red-50/20 p-3.5 dark:border-red-900/40 dark:bg-red-950/20 space-y-2 max-w-md",
        className
      )}
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-red-900 dark:text-red-200">
        <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
        <span>Unable to complete this analysis</span>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
        {message}
      </p>

      {onRetry && (
        <div className="pl-6 pt-1">
          <Button
            variant="outline"
            size="sm"
            className="h-6 px-2.5 text-[11px]"
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-3 w-3" />}
          >
            Retry
          </Button>
        </div>
      )}
    </div>
  );
};
