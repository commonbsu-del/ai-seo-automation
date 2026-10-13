"use client";

import * as React from "react";
import { AlertCircle, BarChart2, Layers, Tag, TrendingUp, Users } from "lucide-react";
import type { NormalizedResultBlock } from "@/lib/n8n/normalize-manager";
import { cn } from "@/lib/utils";

export interface ResultBlockProps {
  block: NormalizedResultBlock;
  className?: string;
}

export const ResultBlock: React.FC<ResultBlockProps> = ({ block, className }) => {
  if (!block || typeof block !== "object") return null;

  const type = (block.type || "generic").toLowerCase();

  switch (type) {
    case "finding":
      return <FindingBlock block={block} className={className} />;
    case "keyword_shortlist":
      return <KeywordShortlistBlock block={block} className={className} />;
    case "rank_status":
      return <RankStatusBlock block={block} className={className} />;
    case "competitor_activity":
      return <CompetitorActivityBlock block={block} className={className} />;
    default:
      return <GenericResultBlock block={block} className={className} />;
  }
};

/**
 * 1. Finding Card (Structured SEO Finding)
 */
function FindingBlock({ block, className }: ResultBlockProps) {
  const data = block.data || {};
  const agentType = typeof data.agent_type === "string" ? data.agent_type : undefined;
  const findingType = typeof data.finding_type === "string" ? data.finding_type : undefined;
  const recommendation = typeof data.recommendation === "string" ? data.recommendation : undefined;
  const detectedAt = typeof data.detected_at === "string" ? formatSafeDate(data.detected_at) : undefined;

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 shadow-2xs space-y-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
          <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
            {block.title || "SEO Finding"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {agentType && (
            <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {formatAgentName(agentType)}
            </span>
          )}
        </div>
      </div>

      {findingType && (
        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <Tag className="h-3 w-3 text-slate-400" />
          <span>{findingType}</span>
        </div>
      )}

      {recommendation && (
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/40 p-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed border border-slate-100 dark:border-slate-800">
          <div className="font-semibold text-[11px] text-slate-900 dark:text-slate-100 mb-0.5">
            Recommendation:
          </div>
          <div>{recommendation}</div>
        </div>
      )}

      {detectedAt && (
        <div className="text-[10px] font-mono text-slate-400 pt-0.5">
          Detected: {detectedAt}
        </div>
      )}
    </div>
  );
}

/**
 * 2. Keyword Shortlist Card
 */
function KeywordShortlistBlock({ block, className }: ResultBlockProps) {
  const data = block.data || {};
  const keywords = Array.isArray(data.keywords) ? data.keywords : [];

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-2xs space-y-2",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <TrendingUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
        <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
          {block.title || "Keyword Opportunities"}
        </span>
      </div>

      {keywords.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {keywords.map((kw: unknown, idx: number) => {
            const kwRecord = typeof kw === "object" && kw !== null ? (kw as Record<string, unknown>) : null;
            const kwText =
              typeof kw === "string"
                ? kw
                : typeof kwRecord?.keyword === "string"
                ? kwRecord.keyword
                : typeof kwRecord?.query === "string"
                ? kwRecord.query
                : JSON.stringify(kw);
            return (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>{kwText}</span>
              </span>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-500">No keyword items available.</p>
      )}
    </div>
  );
}

/**
 * 3. Rank Status Card
 */
function RankStatusBlock({ block, className }: ResultBlockProps) {
  const data = block.data || {};
  const position = data.position ?? data.rank ?? data.current_position;
  const keyword = typeof data.keyword === "string" ? data.keyword : undefined;
  const change = data.change ?? data.position_change;

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-2xs space-y-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <BarChart2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
            {block.title || "Ranking Status"}
          </span>
        </div>
        {position !== undefined && (
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
            Position {String(position)}
          </span>
        )}
      </div>

      {keyword && (
        <div className="text-xs text-slate-600 dark:text-slate-300">
          Target Query: <span className="font-semibold text-slate-800 dark:text-slate-100">{keyword}</span>
        </div>
      )}

      {change !== undefined && (
        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Change: {String(change)}
        </div>
      )}
    </div>
  );
}

/**
 * 4. Competitor Activity Card
 */
function CompetitorActivityBlock({ block, className }: ResultBlockProps) {
  const data = block.data || {};
  const competitor = typeof data.competitor === "string" ? data.competitor : (typeof data.domain === "string" ? data.domain : undefined);
  const summary = typeof data.summary === "string" ? data.summary : (typeof data.activity === "string" ? data.activity : undefined);

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-2xs space-y-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Users className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
          <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
            {block.title || "Competitor Movement"}
          </span>
        </div>
        {competitor && (
          <span className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {competitor}
          </span>
        )}
      </div>

      {summary && (
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {summary}
        </p>
      )}
    </div>
  );
}

/**
 * 5. Generic / Unknown Block Type Tolerant Card
 */
function GenericResultBlock({ block, className }: ResultBlockProps) {
  const data = block.data || {};
  const title = block.title || formatTypeLabel(block.type);

  // Extract human-readable primitive key-values safely
  const safeEntries = Object.entries(data).filter(([, val]) => {
    return val !== null && val !== undefined && typeof val !== "object";
  });

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-2xs space-y-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Layers className="h-3.5 w-3.5 text-slate-500 shrink-0" />
          <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
            {title}
          </span>
        </div>
        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          {block.type}
        </span>
      </div>

      {safeEntries.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs">
          {safeEntries.map(([key, val]) => (
            <div key={key} className="flex flex-col rounded bg-slate-50 dark:bg-slate-800/40 p-2 border border-slate-100 dark:border-slate-800/60">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">
                {formatFieldLabel(key)}
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate mt-0.5">
                {String(val)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatAgentName(type: string): string {
  const map: Record<string, string> = {
    product_seo: "Product SEO",
    rank_checker: "Rank Checker",
    keyword_intelligence: "Keyword Intelligence",
    competitor_intelligence: "Competitor Intelligence",
  };
  return map[type.toLowerCase()] || type.replace(/_/g, " ");
}

function formatTypeLabel(type: string): string {
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatFieldLabel(key: string): string {
  return key.replace(/_/g, " ");
}

function formatSafeDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}
