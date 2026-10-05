import * as React from "react";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface NoDataResultProps {
  message?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export const NoDataResult: React.FC<NoDataResultProps> = ({
  message = "There is no historical ranking data for this keyword.",
  actionLabel = "Open Rankings →",
  actionHref = "/rankings",
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/40 space-y-2.5 max-w-md",
        className
      )}
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
        <Info className="h-4 w-4 text-slate-400 shrink-0" />
        <span>Not enough ranking history yet</span>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
        {message}
      </p>

      <div className="pl-6 pt-1">
        <Link href={actionHref}>
          <Button
            variant="outline"
            size="sm"
            className="h-6 px-2.5 text-[11px]"
            rightIcon={<ArrowRight className="h-3 w-3" />}
          >
            {actionLabel}
          </Button>
        </Link>
      </div>
    </div>
  );
};
