"use client";

import * as React from "react";
import {
  MoreHorizontal,
  ExternalLink,
  Bot,
  ListTodo,
  Eye,
  TrendingUp,
  TrendingDown,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import {
  type RankingItem,
  formatPosition,
  formatMovementChange,
} from "@/data/mock-rankings";
import type { RankingsColumnVisibilityState } from "./rankings-toolbar";

export interface RankingRowProps {
  item: RankingItem;
  columns: RankingsColumnVisibilityState;
  onRowClick: (item: RankingItem) => void;
  onAskManagerWhy: (keyword: string, from?: number | null, to?: number | null) => void;
  onCreateTask: (item: RankingItem) => void;
}

export function RankingRow({
  item,
  columns,
  onRowClick,
  onAskManagerWhy,
  onCreateTask,
}: RankingRowProps) {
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

  const moveChange = formatMovementChange(
    item.currentPosition,
    item.previousPosition,
    item.movementType
  );

  const getAlertBadge = (alert: RankingItem["alert"]) => {
    if (!alert) return null;
    switch (alert) {
      case "entered_top_10":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
            Entered Top 10
          </span>
        );
      case "entered_top_3":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.2 text-[9px] font-semibold text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
            Entered Top 3
          </span>
        );
      case "large_drop":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.2 text-[9px] font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800">
            Dropped 4+
          </span>
        );
      case "new_ranking":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.2 text-[9px] font-semibold text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
            New
          </span>
        );
      case "dropped_out":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.2 text-[9px] font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
            Lost Top 100
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <tr
      tabIndex={0}
      onClick={() => onRowClick(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onRowClick(item);
        }
      }}
      className="group cursor-pointer border-b border-slate-100 transition-colors hover:bg-slate-50/80 focus:bg-slate-50 focus:outline-none dark:border-slate-800/80 dark:hover:bg-slate-800/50"
    >
      {/* 1. Keyword */}
      <td className="py-3 pl-4 pr-3 text-left">
        <div className="flex flex-col min-w-[210px]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400 text-xs transition-colors">
              {item.keyword}
            </span>
            {getAlertBadge(item.alert)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 font-normal">
            {item.cluster}
          </span>
        </div>
      </td>

      {/* 2. Current Position */}
      <td className="py-3 px-3 text-center">
        {item.currentPosition !== null ? (
          <span
            className={`font-mono text-xs font-bold ${
              item.currentPosition <= 3
                ? "text-blue-700 dark:text-blue-400"
                : item.currentPosition <= 10
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-slate-900 dark:text-slate-100"
            }`}
          >
            #{item.currentPosition}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400 italic font-medium">
            {formatPosition(item.currentPosition, item.movementType)}
          </span>
        )}
      </td>

      {/* 3. Previous Position */}
      {columns.previous && (
        <td className="py-3 px-3 text-center">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {item.previousPosition !== null ? `#${item.previousPosition}` : "—"}
          </span>
        </td>
      )}

      {/* 4. Position Change */}
      {columns.change && (
        <td className="py-3 px-3 text-center">
          <div className="inline-flex items-center justify-center gap-1 font-mono text-xs">
            {moveChange.type === "up" && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {moveChange.label}
              </span>
            )}
            {moveChange.type === "down" && (
              <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-0.5">
                <TrendingDown className="h-3 w-3" />
                {moveChange.label}
              </span>
            )}
            {moveChange.type === "new" && (
              <span className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400 font-medium text-[11px]">
                <Sparkles className="h-3 w-3" />
                New
              </span>
            )}
            {moveChange.type === "dropped" && (
              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-medium text-[11px]">
                <AlertTriangle className="h-3 w-3" />
                Dropped Out
              </span>
            )}
            {moveChange.type === "same" && (
              <span className="text-slate-400">
                —
              </span>
            )}
          </div>
        </td>
      )}

      {/* 5. Best Position */}
      {columns.bestPosition && (
        <td className="py-3 px-3 text-center">
          {item.bestPosition !== null ? (
            <Tooltip content="Best recorded position">
              <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                #{item.bestPosition}
              </span>
            </Tooltip>
          ) : (
            <span className="text-slate-400 text-xs">—</span>
          )}
        </td>
      )}

      {/* 6. Ranking URL (Protected width & truncation) */}
      {columns.rankingUrl && (
        <td className="py-3 px-3 text-left w-[200px] min-w-[180px] max-w-[220px]">
          {item.rankingUrl ? (
            <Tooltip content={item.rankingUrl}>
              <a
                href={
                  item.rankingUrl.startsWith("http://") || item.rankingUrl.startsWith("https://")
                    ? item.rankingUrl
                    : item.rankingUrl.startsWith("/")
                    ? `https://wexley.in${item.rankingUrl}`
                    : `https://${item.rankingUrl}`
                }
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title={item.rankingUrl}
                className="group/url inline-flex items-center gap-1 max-w-[180px] text-xs font-mono text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <span className="truncate block max-w-[160px]">
                  {item.rankingUrl}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-40 group-hover/url:opacity-100 transition-opacity" />
              </a>
            </Tooltip>
          ) : (
            <span className="text-slate-400 text-xs italic">—</span>
          )}
        </td>
      )}

      {/* 7. Cluster */}
      {columns.cluster && (
        <td className="py-3 px-3 text-left">
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {item.cluster}
          </span>
        </td>
      )}

      {/* 8. Intent */}
      {columns.intent && (
        <td className="py-3 px-3 text-left">
          <span className="capitalize text-[11px] font-mono text-slate-600 dark:text-slate-300">
            {item.intent}
          </span>
        </td>
      )}

      {/* 9. Last Checked */}
      {columns.lastChecked && (
        <td className="py-3 px-3 text-left whitespace-nowrap">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {item.lastCheckedAt}
          </span>
        </td>
      )}

      {/* 10. Row Actions Menu */}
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
            <div className="absolute right-0 top-full z-30 mt-1 w-48 rounded-md border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-50 zoom-in-95">
              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onRowClick(item);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5 text-slate-400" />
                <span>View Ranking Details</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActionsOpen(false);
                  onAskManagerWhy(item.keyword, item.previousPosition, item.currentPosition);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>Ask SEO Manager Why</span>
              </button>

              {item.rankingUrl && (
                <a
                  href={`https://wexley.in${item.rankingUrl}`}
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
                  onCreateTask(item);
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
