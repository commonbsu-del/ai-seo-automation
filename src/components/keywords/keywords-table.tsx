"use client";

import * as React from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { KeywordItem } from "@/data/mock-keywords";
import { KeywordRow } from "./keyword-row";
import type { ColumnVisibilityState } from "./keywords-toolbar";

export type SortField =
  | "keyword"
  | "volume"
  | "difficulty"
  | "cpc"
  | "position"
  | "opportunity"
  | "lastAnalyzed";

export type SortOrder = "asc" | "desc";

export interface KeywordsTableProps {
  keywords: KeywordItem[];
  columns: ColumnVisibilityState;
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  onRowClick: (keyword: KeywordItem) => void;
  onAskManager: (keyword: string) => void;
  onCreateTask: (keyword: KeywordItem) => void;
  onResetFilters?: () => void;
  isLoading?: boolean;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  className?: string;
}

export function KeywordsTable({
  keywords,
  columns,
  sortField,
  sortOrder,
  onSort,
  onRowClick,
  onAskManager,
  onCreateTask,
  onResetFilters,
  isLoading = false,
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  className,
}: KeywordsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const renderSortIndicator = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="h-3 w-3 text-blue-600 dark:text-blue-400" />
    ) : (
      <ArrowDown className="h-3 w-3 text-blue-600 dark:text-blue-400" />
    );
  };

  return (
    <div className={cn("rounded-lg border border-slate-200 bg-white shadow-2xs overflow-hidden dark:border-slate-800 dark:bg-slate-900", className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          {/* Table Header */}
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 sticky top-0 z-10 backdrop-blur-xs">
            <tr>
              {/* Keyword (always visible) */}
              <th scope="col" className="py-2.5 pl-4 pr-3 text-left">
                <button
                  type="button"
                  onClick={() => onSort("keyword")}
                  className="group flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                >
                  <span>Keyword</span>
                  {renderSortIndicator("keyword")}
                </button>
              </th>

              {/* Volume */}
              {columns.volume && (
                <th scope="col" className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSort("volume")}
                    className="group ml-auto flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                  >
                    <span>Volume</span>
                    {renderSortIndicator("volume")}
                  </button>
                </th>
              )}

              {/* Difficulty */}
              {columns.difficulty && (
                <th scope="col" className="py-2.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => onSort("difficulty")}
                    className="group mx-auto flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                  >
                    <span>KD</span>
                    {renderSortIndicator("difficulty")}
                  </button>
                </th>
              )}

              {/* CPC */}
              {columns.cpc && (
                <th scope="col" className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSort("cpc")}
                    className="group ml-auto flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                  >
                    <span>CPC</span>
                    {renderSortIndicator("cpc")}
                  </button>
                </th>
              )}

              {/* Intent */}
              {columns.intent && (
                <th scope="col" className="py-2.5 px-3 text-left">
                  <span>Intent</span>
                </th>
              )}

              {/* Cluster */}
              {columns.cluster && (
                <th scope="col" className="py-2.5 px-3 text-left">
                  <span>Cluster</span>
                </th>
              )}

              {/* Position */}
              {columns.position && (
                <th scope="col" className="py-2.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => onSort("position")}
                    className="group mx-auto flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                  >
                    <span>Position</span>
                    {renderSortIndicator("position")}
                  </button>
                </th>
              )}

              {/* Change */}
              {columns.change && (
                <th scope="col" className="py-2.5 px-3 text-center">
                  <span>Change</span>
                </th>
              )}

              {/* Ranking URL */}
              {columns.rankingUrl && (
                <th scope="col" className="py-2.5 px-3 text-left w-[200px] min-w-[180px] max-w-[220px]">
                  <span>Ranking URL</span>
                </th>
              )}

              {/* Opportunity */}
              {columns.opportunity && (
                <th scope="col" className="py-2.5 px-3 text-left w-[120px] min-w-[110px]">
                  <button
                    type="button"
                    onClick={() => onSort("opportunity")}
                    className="group flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                  >
                    <span>Opportunity</span>
                    {renderSortIndicator("opportunity")}
                  </button>
                </th>
              )}

              {/* Last Analyzed */}
              {columns.lastAnalyzed && (
                <th scope="col" className="py-2.5 px-3 text-left w-[110px] min-w-[100px]">
                  <button
                    type="button"
                    onClick={() => onSort("lastAnalyzed")}
                    className="group flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none"
                  >
                    <span>Analyzed</span>
                    {renderSortIndicator("lastAnalyzed")}
                  </button>
                </th>
              )}

              {/* Actions Header */}
              <th scope="col" className="py-2.5 pr-4 pl-2 text-right w-10">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              // Loading Skeleton Rows
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="py-3 pl-4 pr-3">
                    <div className="h-4 w-36 bg-slate-200 rounded dark:bg-slate-800" />
                    <div className="h-3 w-20 bg-slate-100 rounded mt-1.5 dark:bg-slate-800/60" />
                  </td>
                  {columns.volume && (
                    <td className="py-3 px-3 text-right">
                      <div className="h-4 w-12 bg-slate-200 rounded ml-auto dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.difficulty && (
                    <td className="py-3 px-3 text-center">
                      <div className="h-4 w-10 bg-slate-200 rounded mx-auto dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.cpc && (
                    <td className="py-3 px-3 text-right">
                      <div className="h-4 w-12 bg-slate-200 rounded ml-auto dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.intent && (
                    <td className="py-3 px-3">
                      <div className="h-4 w-16 bg-slate-200 rounded dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.cluster && (
                    <td className="py-3 px-3">
                      <div className="h-4 w-20 bg-slate-200 rounded dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.position && (
                    <td className="py-3 px-3 text-center">
                      <div className="h-4 w-8 bg-slate-200 rounded mx-auto dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.change && (
                    <td className="py-3 px-3 text-center">
                      <div className="h-4 w-8 bg-slate-200 rounded mx-auto dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.rankingUrl && (
                    <td className="py-3 px-3 w-[200px] min-w-[180px] max-w-[220px]">
                      <div className="h-4 w-28 bg-slate-200 rounded dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.opportunity && (
                    <td className="py-3 px-3 w-[120px] min-w-[110px]">
                      <div className="h-4 w-14 bg-slate-200 rounded dark:bg-slate-800" />
                    </td>
                  )}
                  {columns.lastAnalyzed && (
                    <td className="py-3 px-3 w-[110px] min-w-[100px]">
                      <div className="h-4 w-14 bg-slate-200 rounded dark:bg-slate-800" />
                    </td>
                  )}
                  <td className="py-3 pr-4 pl-2 text-right">
                    <div className="h-4 w-4 bg-slate-200 rounded ml-auto dark:bg-slate-800" />
                  </td>
                </tr>
              ))
            ) : keywords.length > 0 ? (
              keywords.map((kw) => (
                <KeywordRow
                  key={kw.id}
                  keyword={kw}
                  columns={columns}
                  onRowClick={onRowClick}
                  onAskManager={onAskManager}
                  onCreateTask={onCreateTask}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={12}
                  className="py-12 text-center text-slate-500 dark:text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <SearchX className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      No keywords match your filters
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm">
                      Try broadening your search query or resetting active intent and difficulty filters.
                    </p>
                    {onResetFilters && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={onResetFilters}
                        className="mt-2 text-xs"
                      >
                        Clear Filters
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Showing <strong className="font-semibold text-slate-900 dark:text-slate-100">{startItem}</strong> to{" "}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">{endItem}</strong> of{" "}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">{totalItems}</strong> keywords
          </span>

          {onPageSizeChange && (
            <div className="flex items-center gap-1.5 ml-2">
              <span className="text-[11px] text-slate-400">Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="h-6 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>
          )}
        </div>

        {/* Page Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1 || isLoading}
            onClick={() => onPageChange(currentPage - 1)}
            className="h-7 px-2.5 text-xs"
          >
            Previous
          </Button>

          {/* Numbered Page Buttons */}
          <div className="flex items-center gap-1 px-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              if (
                totalPages > 6 &&
                p !== 1 &&
                p !== totalPages &&
                Math.abs(p - currentPage) > 1
              ) {
                if (p === 2 || p === totalPages - 1) {
                  return (
                    <span key={p} className="px-1 text-slate-400">
                      ...
                    </span>
                  );
                }
                return null;
              }

              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={cn(
                    "h-7 w-7 rounded text-xs font-mono font-medium transition-colors",
                    currentPage === p
                      ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                      : "text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
                  )}
                >
                  {p}
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages || isLoading}
            onClick={() => onPageChange(currentPage + 1)}
            className="h-7 px-2.5 text-xs"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
