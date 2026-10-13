"use client";

import * as React from "react";
import {
  MoreHorizontal,
  ExternalLink,
  Bot,
  ListTodo,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";
import {
  type KeywordItem,
  formatVolume,
  formatCpc,
  getDifficultyDescriptor,
  getPositionDelta,
} from "@/data/mock-keywords";
import type { ColumnVisibilityState } from "./keywords-toolbar";

export interface KeywordRowProps {
  keyword: KeywordItem;
  columns: ColumnVisibilityState;
  onRowClick: (keyword: KeywordItem) => void;
  onAskManager: (keyword: string) => void;
  onCreateTask: (keyword: KeywordItem) => void;
}

export function KeywordRow({
  keyword,
  columns,
  onRowClick,
  onAskManager,
  onCreateTask,
}: KeywordRowProps) {
  const [actionsOpen, setActionsOpen] = React.useState(false);
  const actionsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const diffInfo = getDifficultyDescriptor(keyword.difficulty);
  const posDelta = getPositionDelta(keyword.currentPosition, keyword.previousPosition);

  const getOpportunityBadge = (opp: KeywordItem["opportunity"]) => {
    switch (opp) {
      case "high":
        return (
          <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            High
          </span>
        );
      case "medium":
        return (
          <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Medium
          </span>
        );
      case "low":
        return (
          <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            Low
          </span>
        );
      default:
        return <span className="text-slate-400 text-xs">—</span>;
    }
  };

  const getIntentBadge = (intent: KeywordItem["intent"]) => {
    switch (intent) {
      case "transactional":
        return (
          <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/40">
            Transactional
          </span>
        );
      case "commercial":
        return (
          <span className="inline-block rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-medium text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60 dark:border-purple-900/40">
            Commercial
          </span>
        );
      case "informational":
        return (
          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/40">
            Informational
          </span>
        );
      case "navigational":
        return (
          <span className="inline-block rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200/60 dark:border-teal-900/40">
            Navigational
          </span>
        );
    }
  };

  return (
    <tr
      tabIndex={0}
      onClick={() => onRowClick(keyword)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onRowClick(keyword);
        }
      }}
      className="group cursor-pointer border-b border-slate-100 transition-colors hover:bg-slate-50/80 focus:bg-slate-50 focus:outline-none dark:border-slate-800/80 dark:hover:bg-slate-800/50"
    >
      {/* 1. Keyword */}
      <td className="py-3 pl-4 pr-3 text-left">
        <div className="flex flex-col min-w-[200px]">
          <span className="font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400 text-xs transition-colors">
            {keyword.keyword}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 font-normal">
            {keyword.cluster}
          </span>
        </div>
      </td>

      {/* 2. Volume */}
      {columns.volume && (
        <td className="py-3 px-3 text-right">
          <Tooltip content={keyword.searchVolume ? `${keyword.searchVolume.toLocaleString()} monthly searches` : "Unavailable"}>
            <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
              {formatVolume(keyword.searchVolume)}
            </span>
          </Tooltip>
        </td>
      )}

      {/* 3. Difficulty */}
      {columns.difficulty && (
        <td className="py-3 px-3 text-center">
          {keyword.difficulty !== null ? (
            <Tooltip content={`SEO Keyword Difficulty: ${keyword.difficulty}/100 (${diffInfo.label})`}>
              <div className="inline-flex items-center gap-1.5">
                <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {keyword.difficulty}
                </span>
                <span className={cn("text-[9px] px-1 py-0.2 rounded font-medium border", diffInfo.colorClass)}>
                  {diffInfo.label}
                </span>
              </div>
            </Tooltip>
          ) : (
            <span className="text-slate-400 text-xs">—</span>
          )}
        </td>
      )}

      {/* 4. CPC */}
      {columns.cpc && (
        <td className="py-3 px-3 text-right">
          <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
            {formatCpc(keyword.cpc)}
          </span>
        </td>
      )}

      {/* 5. Intent */}
      {columns.intent && (
        <td className="py-3 px-3 text-left">
          {getIntentBadge(keyword.intent)}
        </td>
      )}

      {/* 6. Cluster */}
      {columns.cluster && (
        <td className="py-3 px-3 text-left">
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {keyword.cluster}
          </span>
        </td>
      )}

      {/* 7. Position */}
      {columns.position && (
        <td className="py-3 px-3 text-center">
          {keyword.currentPosition !== null ? (
            <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
              #{keyword.currentPosition}
            </span>
          ) : (
            <span className="text-[11px] text-slate-400 italic font-medium">
              Not Ranking
            </span>
          )}
        </td>
      )}

      {/* 8. Change */}
      {columns.change && (
        <td className="py-3 px-3 text-center">
          <div className="inline-flex items-center justify-center gap-1 font-mono text-xs">
            {posDelta.type === "up" && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center">
                {posDelta.label}
              </span>
            )}
            {posDelta.type === "down" && (
              <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center">
                {posDelta.label}
              </span>
            )}
            {posDelta.type === "new" && (
              <span className="text-blue-600 dark:text-blue-400 font-medium text-[11px]">
                New
              </span>
            )}
            {posDelta.type === "same" && (
              <span className="text-slate-400">
                —
              </span>
            )}
            {posDelta.type === "none" && (
              <span className="text-slate-400">
                —
              </span>
            )}
          </div>
        </td>
      )}

      {/* 9. Ranking URL */}
      {columns.rankingUrl && (
        <td className="py-3 px-3 text-left w-[200px] min-w-[180px] max-w-[220px]">
          {keyword.rankingUrl ? (
            <Tooltip content={keyword.rankingUrl}>
              <a
                href={
                  keyword.rankingUrl.startsWith("http")
                    ? keyword.rankingUrl
                    : `https://wexley.in${keyword.rankingUrl.startsWith("/") ? "" : "/"}${keyword.rankingUrl}`
                }
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title={keyword.rankingUrl}
                className="group/url inline-flex items-center gap-1 max-w-[180px] text-xs font-mono text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <span className="truncate block max-w-[160px]">
                  {keyword.rankingUrl}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-40 group-hover/url:opacity-100 transition-opacity" />
              </a>
            </Tooltip>
          ) : (
            <span className="text-slate-400 text-xs italic">—</span>
          )}
        </td>
      )}

      {/* 10. Opportunity */}
      {columns.opportunity && (
        <td className="py-3 px-3 text-left w-[120px] min-w-[110px]">
          {getOpportunityBadge(keyword.opportunity)}
        </td>
      )}

      {/* 11. Last Analyzed */}
      {columns.lastAnalyzed && (
        <td className="py-3 px-3 text-left whitespace-nowrap w-[110px] min-w-[100px]">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {keyword.lastAnalyzedAt}
          </span>
        </td>
      )}

      {/* 12. Row Actions Menu */}
      <td className="py-3 pr-4 pl-2 text-right" onClick={(e) => e.stopPropagation()}>
        <div ref={actionsRef} className="relative inline-block text-left">
          <button
            type="button"
            onClick={() => setActionsOpen((prev) => !prev)}
            aria-label="Row actions"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {actionsOpen && (
            <div className="absolute right-0 top-full z-30 mt-1 w-44 rounded-md border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-50 zoom-in-95">
              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onRowClick(keyword);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5 text-slate-400" />
                <span>View Details</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onAskManager(keyword.keyword);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>Ask SEO Manager</span>
              </button>

              {keyword.rankingUrl && (
                <a
                  href={`https://wexley.in${keyword.rankingUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setActionsOpen(false)}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  <span>Open Ranking URL</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onCreateTask(keyword);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ListTodo className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Create Task</span>
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
