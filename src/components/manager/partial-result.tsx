import * as React from "react";
import { AlertCircle, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PartialStatusItem } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface PartialResultProps {
  items: PartialStatusItem[];
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const PartialResult: React.FC<PartialResultProps> = ({
  items,
  message = "Ranking and product data were available. Competitor data could not be loaded.",
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-amber-200/80 bg-amber-50/30 p-3.5 dark:border-amber-900/40 dark:bg-amber-950/20 space-y-2.5 max-w-md",
        className
      )}
    >
      <div>
        <span className="font-semibold text-xs text-amber-900 dark:text-amber-200 block">
          Partial analysis
        </span>
        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
          {message}
        </p>
      </div>

      <div className="space-y-1 font-mono text-[11px] pt-1 border-t border-amber-200/60 dark:border-amber-900/40">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            {item.status === "available" ? (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <Check className="h-3 w-3" />
                <span>{item.tool}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <AlertCircle className="h-3 w-3" />
                <span>{item.tool} {item.note && `(${item.note})`}</span>
              </span>
            )}
          </div>
        ))}
      </div>

      {onRetry && (
        <div className="pt-1">
          <Button
            variant="outline"
            size="sm"
            className="h-6 px-2 text-[11px]"
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-3 w-3" />}
          >
            Retry unavailable check
          </Button>
        </div>
      )}
    </div>
  );
};
