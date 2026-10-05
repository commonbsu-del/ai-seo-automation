import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type AlertSeverity = "critical" | "warning" | "success" | "info";

export interface AlertCardProps {
  severity: AlertSeverity;
  title: string;
  description: string;
  timestamp?: string;
  entity?: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

const severityConfig: Record<
  AlertSeverity,
  {
    icon: typeof AlertCircle;
    border: string;
    bg: string;
    iconColor: string;
    titleColor: string;
  }
> = {
  critical: {
    icon: AlertCircle,
    border: "border-red-200 dark:border-red-900/60",
    bg: "bg-red-50/70 dark:bg-red-950/20",
    iconColor: "text-red-600 dark:text-red-400",
    titleColor: "text-red-900 dark:text-red-200",
  },
  warning: {
    icon: AlertTriangle,
    border: "border-amber-200 dark:border-amber-900/60",
    bg: "bg-amber-50/70 dark:bg-amber-950/20",
    iconColor: "text-amber-600 dark:text-amber-400",
    titleColor: "text-amber-900 dark:text-amber-200",
  },
  success: {
    icon: CheckCircle2,
    border: "border-emerald-200 dark:border-emerald-900/60",
    bg: "bg-emerald-50/70 dark:bg-emerald-950/20",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    titleColor: "text-emerald-900 dark:text-emerald-200",
  },
  info: {
    icon: Info,
    border: "border-sky-200 dark:border-sky-900/60",
    bg: "bg-sky-50/70 dark:bg-sky-950/20",
    iconColor: "text-sky-600 dark:text-sky-400",
    titleColor: "text-sky-900 dark:text-sky-200",
  },
};

export const AlertCard: React.FC<AlertCardProps> = ({
  severity,
  title,
  description,
  timestamp,
  entity,
  actionText,
  onAction,
  className,
}) => {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3.5 rounded-xl border p-4 transition-colors",
        config.border,
        config.bg,
        className
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0 mt-0.5", config.iconColor)} />
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className={cn("text-xs font-semibold", config.titleColor)}>
            {title}
          </h4>
          {entity && (
            <Badge variant="neutral" className="text-[10px] px-1.5 py-0 h-4">
              {entity}
            </Badge>
          )}
          {timestamp && (
            <span className="text-[11px] text-slate-400 ml-auto font-mono">
              {timestamp}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>

        {actionText && (
          <div className="mt-2.5">
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline underline-offset-2 cursor-pointer"
            >
              <span>{actionText}</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
