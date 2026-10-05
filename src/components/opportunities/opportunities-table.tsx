'use client';

import * as React from 'react';
import { ChevronUp, ChevronDown, ArrowUpDown, SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { OpportunityRow } from './opportunity-row';
import type { OpportunityItem, OpportunityStatus } from '@/data/mock-opportunities';
import type { OpportunitiesColumnVisibilityState } from './opportunities-toolbar';

export type OpportunitySortField = 'priority' | 'potential' | 'updated' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface OpportunitiesTableProps {
  items: OpportunityItem[];
  columns: OpportunitiesColumnVisibilityState;
  sortField: OpportunitySortField;
  sortOrder: SortOrder;
  onSort: (field: OpportunitySortField) => void;
  onOpenCreateTask: (item: OpportunityItem) => void;
  onAskManager: (item: OpportunityItem) => void;
  onStatusChange: (id: string, status: OpportunityStatus) => void;
  onResetFilters: () => void;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isLoading?: boolean;
  className?: string;
}

export function OpportunitiesTable({
  items,
  columns,
  sortField,
  sortOrder,
  onSort,
  onOpenCreateTask,
  onAskManager,
  onStatusChange,
  onResetFilters,
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
  className,
}: OpportunitiesTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  const renderSortIndicator = (field: OpportunitySortField) => {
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
        {Array.from({ length: 8 }).map((_, i) => (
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
          {/* Header */}
          <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 select-none">
            <tr>
              {/* Opportunity */}
              <th scope="col" className="py-2.5 px-3 min-w-[220px] max-w-[280px]">
                <span>Opportunity</span>
              </th>

              {/* Priority */}
              <th scope="col" className="py-2.5 px-3 w-[100px] min-w-[95px]">
                <button
                  type="button"
                  onClick={() => onSort('priority')}
                  className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>Priority</span>
                  {renderSortIndicator('priority')}
                </button>
              </th>

              {/* Type */}
              {columns.type && (
                <th scope="col" className="py-2.5 px-3 w-[120px] min-w-[110px]">
                  <span>Type</span>
                </th>
              )}

              {/* Affected Entity */}
              {columns.entity && (
                <th scope="col" className="py-2.5 px-3 min-w-[150px] max-w-[200px]">
                  <span>Affected Entity</span>
                </th>
              )}

              {/* Potential */}
              {columns.potential && (
                <th scope="col" className="py-2.5 px-3 w-[150px] min-w-[130px]">
                  <button
                    type="button"
                    onClick={() => onSort('potential')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Potential</span>
                    {renderSortIndicator('potential')}
                  </button>
                </th>
              )}

              {/* Source */}
              {columns.source && (
                <th scope="col" className="py-2.5 px-3 w-[140px] min-w-[125px]">
                  <span>Source</span>
                </th>
              )}

              {/* Status */}
              {columns.status && (
                <th scope="col" className="py-2.5 px-3 w-[110px] min-w-[100px]">
                  <button
                    type="button"
                    onClick={() => onSort('status')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Status</span>
                    {renderSortIndicator('status')}
                  </button>
                </th>
              )}

              {/* Updated */}
              {columns.updated && (
                <th scope="col" className="py-2.5 px-3 w-[100px] min-w-[90px]">
                  <button
                    type="button"
                    onClick={() => onSort('updated')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Updated</span>
                    {renderSortIndicator('updated')}
                  </button>
                </th>
              )}

              {/* Actions */}
              <th scope="col" className="py-2.5 px-3 w-[50px] text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {items.length > 0 ? (
              items.map((item) => (
                <OpportunityRow
                  key={item.id}
                  item={item}
                  columns={columns}
                  onOpenCreateTask={onOpenCreateTask}
                  onAskManager={onAskManager}
                  onStatusChange={onStatusChange}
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
                      No matching opportunities found
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Try clearing search or adjusting active filters.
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
              <strong className="font-semibold text-slate-700 dark:text-slate-200">{totalItems}</strong> opportunities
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
