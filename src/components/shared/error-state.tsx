import * as React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  errorCode?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Something went wrong",
  message = "An error occurred while loading this section. Please try again.",
  errorCode,
  onRetry,
  className,
}) => {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/40 p-8 text-center dark:border-red-900/50 dark:bg-red-950/20",
        className
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-red-900 dark:text-red-200">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs text-red-700 dark:text-red-400 leading-relaxed">
        {message}
      </p>

      {errorCode && (
        <span className="mt-2 font-mono text-[10px] text-red-500/80">
          Ref: {errorCode}
        </span>
      )}

      {onRetry && (
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-3.5 w-3.5 text-red-600" />}
            className="border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900 dark:bg-slate-900 dark:text-red-300"
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
};
