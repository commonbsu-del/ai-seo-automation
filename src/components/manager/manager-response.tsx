"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, RotateCcw, CheckSquare, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import type {
  ManagerMessageData,
  RecommendedAction,
} from "@/data/mock-manager";
import { MetricInline } from "./metric-inline";
import { KeywordInsightBlock } from "./keyword-insight";
import { RankingInsightBlock } from "./ranking-insight";
import { ProductInsightBlock } from "./product-insight";
import { CompetitorInsightBlock } from "./competitor-insight";
import { SummaryInsight } from "./summary-insight";
import { Sources } from "./sources";
import { RecommendedActionBlock } from "./recommended-action";
import { ResultBlock } from "./result-block";
import { AnalysisState } from "./analysis-state";
import { ProgressChecklist } from "./progress-checklist";
import { PartialResult } from "./partial-result";
import { ErrorResult } from "./error-result";
import { NoDataResult } from "./no-data-result";
import { cn } from "@/lib/utils";

export interface ManagerResponseProps {
  message: ManagerMessageData;
  clientName: string;
  onCreateTask?: (action: RecommendedAction) => void;
  onFollowUpClick?: (prompt: string) => void;
  onRetry?: (messageId: string) => void;
  className?: string;
}

export const ManagerResponse: React.FC<ManagerResponseProps> = ({
  message,
  clientName,
  onCreateTask,
  onFollowUpClick,
  onRetry,
  className,
}) => {
  const { showToast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(message.content);
    }
    setCopied(true);
    showToast({
      title: "Copied",
      description: "Response text copied to clipboard.",
      type: "info",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("space-y-4 pt-1", className)}>
      {/* Header Info */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xs text-slate-900 dark:text-white">
            SEO Manager
          </span>
          {message.freshnessLabel && (
            <>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="font-mono text-[11px] text-slate-400">
                {message.freshnessLabel}
              </span>
            </>
          )}
        </div>

        <span className="font-mono text-[10px] text-slate-400">
          {message.timestamp}
        </span>
      </div>

      {/* Analyzing / Loading State */}
      {message.status === "analyzing" && (
        <AnalysisState clientName={clientName} />
      )}

      {/* Long-running Analysis Checklist */}
      {message.progressSteps && message.progressSteps.length > 0 && (
        <ProgressChecklist steps={message.progressSteps} />
      )}

      {/* Partial Result State Banner */}
      {message.status === "partial" && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200/80 bg-amber-50/60 p-2.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>Notice: This assessment is based on partial SEO telemetry. Some specialist nodes may still be synchronizing.</span>
        </div>
      )}

      {/* Partial Result Details (if tools status available) */}
      {message.status === "partial" && message.partialStatus && (
        <PartialResult
          items={message.partialStatus}
          message={message.errorMessage}
          onRetry={onRetry ? () => onRetry(message.id) : undefined}
        />
      )}

      {/* Failed Request State */}
      {message.status === "failed" && (
        <ErrorResult
          message={message.errorMessage || message.content}
          onRetry={onRetry ? () => onRetry(message.id) : undefined}
        />
      )}

      {/* No Data State */}
      {message.status === "no-data" && (
        <NoDataResult message={message.errorMessage || message.content} />
      )}

      {/* Narrative Response Text (Document Style) */}
      {message.status !== "analyzing" && message.status !== "failed" && (
        <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed space-y-2 whitespace-pre-line">
          {message.content}
        </div>
      )}

      {/* Structured Sections (e.g. Contributing Factors, Evidence) */}
      {message.sections && message.sections.length > 0 && (
        <div className="space-y-3 pt-1">
          {message.sections.map((sec, idx) => (
            <div key={idx} className="space-y-1">
              {sec.title && (
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                  {sec.title}
                </h4>
              )}
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {sec.content}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inline Metrics Row */}
      {message.inlineMetrics && message.inlineMetrics.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {message.inlineMetrics.map((met, idx) => (
            <MetricInline
              key={idx}
              label={met.label}
              value={met.value}
              trend={met.trend}
            />
          ))}
        </div>
      )}

      {/* Keyword Insights Grid */}
      {message.keywordInsights && message.keywordInsights.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {message.keywordInsights.map((kw, idx) => (
            <KeywordInsightBlock key={idx} keyword={kw} />
          ))}
        </div>
      )}

      {/* Ranking Insights Grid */}
      {message.rankingInsights && message.rankingInsights.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {message.rankingInsights.map((rk, idx) => (
            <RankingInsightBlock key={idx} ranking={rk} />
          ))}
        </div>
      )}

      {/* Product Insights Stack */}
      {message.productInsights && message.productInsights.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {message.productInsights.map((prod, idx) => (
            <ProductInsightBlock key={idx} product={prod} />
          ))}
        </div>
      )}

      {/* Competitor Insights Stack */}
      {message.competitorInsights && message.competitorInsights.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {message.competitorInsights.map((comp, idx) => (
            <CompetitorInsightBlock key={idx} competitor={comp} />
          ))}
        </div>
      )}

      {/* Summary Metrics for Weekly Recap */}
      {message.summaryMetrics && message.summaryMetrics.length > 0 && (
        <div className="pt-1">
          <SummaryInsight metrics={message.summaryMetrics} />
        </div>
      )}

      {/* Structured Result Blocks (Findings, Opportunities, Status, etc.) */}
      {message.resultBlocks && message.resultBlocks.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {message.resultBlocks.map((block, idx) => (
            <ResultBlock key={idx} block={block} />
          ))}
        </div>
      )}

      {/* Recommended Action Block */}
      {message.recommendedAction && (
        <div className="pt-1">
          <RecommendedActionBlock
            action={message.recommendedAction}
            onCreateTask={onCreateTask}
          />
        </div>
      )}

      {/* Sources Display */}
      {message.sources && message.sources.length > 0 && (
        <Sources sources={message.sources} />
      )}

      {/* Contextual Follow-Up Prompts */}
      {message.followUpPrompts && message.followUpPrompts.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-slate-400 mr-1">
            Continue:
          </span>
          {message.followUpPrompts.map((promptText, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onFollowUpClick && onFollowUpClick(promptText)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-700 shadow-2xs transition-all cursor-pointer"
            >
              <span>{promptText}</span>
            </button>
          ))}
        </div>
      )}

      {/* Deep Specialist Links (Validated Internal Safe Links) */}
      {message.actionLinks && message.actionLinks.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {message.actionLinks
            .filter((link) => typeof link.href === "string" && link.href.startsWith("/") && !link.href.startsWith("//"))
            .map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>{link.label}</span>
              </Link>
            ))}
        </div>
      )}

      {/* Response Actions Bar (Copy, Retry, Create Task) */}
      {message.status !== "analyzing" && (
        <div className="flex items-center gap-3 pt-2 text-[11px] font-mono text-slate-400 border-t border-slate-100 dark:border-slate-800/80">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>

          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry(message.id)}
              className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Retry</span>
            </button>
          )}

          {message.recommendedAction && onCreateTask && (
            <button
              type="button"
              onClick={() => onCreateTask(message.recommendedAction!)}
              className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer ml-auto"
            >
              <CheckSquare className="h-3 w-3" />
              <span>Create Task</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
