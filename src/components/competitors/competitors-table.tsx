'use client';

import * as React from 'react';
import { ChevronUp, ChevronDown, ArrowUpDown, SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CompetitorRow } from './competitor-row';
import type { CompetitorItem } from '@/data/mock-competitors';
import type { CompetitorsColumnVisibilityState } from './competitors-toolbar';

export type CompetitorSortField =
  | 'name'
  | 'rankingKeywords'
  | 'top3'
  | 'top10'
  | 'keywordGaps'
  | 'lastChecked';

export type SortOrder = 'asc' | 'desc';

export interface CompetitorsTableProps {
  items: CompetitorItem[];
  columns: CompetitorsColumnVisibilityState;
  sortField: CompetitorSortField;
  sortOrder: SortOrder;
  onSort: (field: CompetitorSortField) => void;
  onRefreshAnalysis: (item: CompetitorItem) => void;
  onAskManager: (item: CompetitorItem) => void;
  onCreateTask: (item: CompetitorItem) => void;
  onResetFilters: () => void;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isLoading?: boolean;
  className?: string;
}

export function CompetitorsTable({
  items,
  columns,
  sortField,
  sortOrder,
  onSort,
  onRefreshAnalysis,
  onAskManager,
  onCreateTask,
  onResetFilters,
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
  className,
}: CompetitorsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  const renderSortIndicator = (field: CompetitorSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-3 w-3 opacity-30 group-hover:opacity-70" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="ml-1 h-3 w-3 text-blue-600 dark:text-blue-400" />
    ) : (
      <ChevronDown className="ml-1 h-3 w-3 text-blue-600 dark:text-blue-400" />
    );
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-slate-200/90 bg-white p-6 space-y-3 dark:border-slate-800/90 dark:bg-slate-900/90 animate-pulse">
        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 bg-slate-50 dark:bg-slate-800/50 rounded w-full" />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          {/* Table Header */}
          <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 select-none">
            <tr>
              {/* Competitor */}
              <th scope="col" className="py-2.5 px-3 min-w-[190px] max-w-[240px]">
                <button
                  type="button"
                  onClick={() => onSort('name')}
                  className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>Competitor</span>
                  {renderSortIndicator('name')}
                </button>
              </th>

              {/* Type */}
              {columns.type && (
                <th scope="col" className="py-2.5 px-3 w-[130px] min-w-[120px]">
                  <span>Type</span>
                </th>
              )}

              {/* Ranking Keywords */}
              {columns.rankingKeywords && (
                <th scope="col" className="py-2.5 px-3 w-[120px] min-w-[110px]">
                  <button
                    type="button"
                    onClick={() => onSort('rankingKeywords')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Ranking Keywords</span>
                    {renderSortIndicator('rankingKeywords')}
                  </button>
                </th>
              )}

              {/* Top 3 */}
              {columns.top3 && (
                <th scope="col" className="py-2.5 px-3 w-[90px] min-w-[80px]">
                  <button
                    type="button"
                    onClick={() => onSort('top3')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Top 3</span>
                    {renderSortIndicator('top3')}
                  </button>
                </th>
              )}

              {/* Top 10 */}
              {columns.top10 && (
                <th scope="col" className="py-2.5 px-3 w-[90px] min-w-[80px]">
                  <button
                    type="button"
                    onClick={() => onSort('top10')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Top 10</span>
                    {renderSortIndicator('top10')}
                  </button>
                </th>
              )}

              {/* Keyword Gaps */}
              {columns.keywordGaps && (
                <th scope="col" className="py-2.5 px-3 w-[110px] min-w-[100px]">
                  <button
                    type="button"
                    onClick={() => onSort('keywordGaps')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Keyword Gaps</span>
                    {renderSortIndicator('keywordGaps')}
                  </button>
                </th>
              )}

              {/* Recent Changes */}
              {columns.recentChanges && (
                <th scope="col" className="py-2.5 px-3 min-w-[150px] max-w-[200px]">
                  <span>Recent Changes</span>
                </th>
              )}

              {/* Last Checked */}
              {columns.lastChecked && (
                <th scope="col" className="py-2.5 px-3 w-[110px] min-w-[100px]">
                  <button
                    type="button"
                    onClick={() => onSort('lastChecked')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Last Checked</span>
                    {renderSortIndicator('lastChecked')}
                  </button>
                </th>
              )}

              {/* Actions */}
              <th scope="col" className="py-2.5 px-3 w-[50px] text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {items.length > 0 ? (
              items.map((item) => (
                <CompetitorRow
                  key={item.id}
                  item={item}
                  columns={columns}
                  onRefreshAnalysis={onRefreshAnalysis}
                  onAskManager={onAskManager}
                  onCreateTask={onCreateTask}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 px-4 text-center text-slate-500 dark:text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 mb-2.5">
                      <SearchX className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      No matching competitors found
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Try clearing search or relaxing active filters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="mt-3 text-xs h-7 cursor-pointer"
                    >
                      Reset filters
                    </Button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200/80 px-3 py-2.5 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="font-semibold text-slate-700 dark:text-slate-200">{startItem}</strong> to{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">{endItem}</strong> of{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">{totalItems}</strong> competitors
            </span>

            <div className="hidden sm:flex items-center gap-1.5 ml-4 pl-4 border-l border-slate-200 dark:border-slate-800">
              <span className="text-[11px]">Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="h-6 rounded border border-slate-200 bg-white px-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-900 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="h-7 px-2.5 text-xs cursor-pointer"
            >
              Previous
            </Button>
            <span className="px-2 font-mono text-[11px]">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="h-7 px-2.5 text-xs cursor-pointer"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
