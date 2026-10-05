'use client';

import * as React from 'react';
import {
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  SearchX,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ProductRow } from './product-row';
import type { ProductDetailItem } from '@/data/mock-products';
import type { ProductsColumnVisibilityState } from './products-toolbar';

export type ProductSortField = 'product' | 'seoHealth' | 'position' | 'issues' | 'lastAudit';
export type SortOrder = 'asc' | 'desc';

export interface ProductsTableProps {
  items: ProductDetailItem[];
  columns: ProductsColumnVisibilityState;
  sortField: ProductSortField;
  sortOrder: SortOrder;
  onSort: (field: ProductSortField) => void;
  onRefreshAudit: (item: ProductDetailItem) => void;
  onAskManager: (item: ProductDetailItem) => void;
  onCreateTask: (item: ProductDetailItem) => void;
  onResetFilters: () => void;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isLoading?: boolean;
  className?: string;
}

export function ProductsTable({
  items,
  columns,
  sortField,
  sortOrder,
  onSort,
  onRefreshAudit,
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
}: ProductsTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  const renderSortIndicator = (field: ProductSortField) => {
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
      <div className="rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden p-6 space-y-3 animate-pulse">
        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded w-full" />
        {Array.from({ length: 10 }).map((_, i) => (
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
              {/* Product */}
              <th scope="col" className="py-2.5 px-3 min-w-[190px] max-w-[240px]">
                <button
                  type="button"
                  onClick={() => onSort('product')}
                  className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>Product</span>
                  {renderSortIndicator('product')}
                </button>
              </th>

              {/* SEO Health */}
              <th scope="col" className="py-2.5 px-3 w-[140px] min-w-[130px]">
                <button
                  type="button"
                  onClick={() => onSort('seoHealth')}
                  className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>SEO Health</span>
                  {renderSortIndicator('seoHealth')}
                </button>
              </th>

              {/* Main Keyword */}
              {columns.mainKeyword && (
                <th scope="col" className="py-2.5 px-3 min-w-[170px] max-w-[230px]">
                  <span>Main Keyword</span>
                </th>
              )}

              {/* Position */}
              {columns.position && (
                <th scope="col" className="py-2.5 px-3 w-[95px] min-w-[85px]">
                  <button
                    type="button"
                    onClick={() => onSort('position')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Position</span>
                    {renderSortIndicator('position')}
                  </button>
                </th>
              )}

              {/* Issues */}
              {columns.issues && (
                <th scope="col" className="py-2.5 px-3 w-[110px] min-w-[100px]">
                  <button
                    type="button"
                    onClick={() => onSort('issues')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Issues</span>
                    {renderSortIndicator('issues')}
                  </button>
                </th>
              )}

              {/* Category */}
              {columns.category && (
                <th scope="col" className="py-2.5 px-3 w-[110px] min-w-[95px]">
                  <span>Category</span>
                </th>
              )}

              {/* Search Volume */}
              {columns.searchVolume && (
                <th scope="col" className="py-2.5 px-3 w-[100px] min-w-[90px]">
                  <span>Volume</span>
                </th>
              )}

              {/* Last Audit */}
              {columns.lastAudit && (
                <th scope="col" className="py-2.5 px-3 w-[115px] min-w-[105px]">
                  <button
                    type="button"
                    onClick={() => onSort('lastAudit')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Last Audit</span>
                    {renderSortIndicator('lastAudit')}
                  </button>
                </th>
              )}

              {/* Row Actions header */}
              <th scope="col" className="py-2.5 px-3 w-[50px] text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {items.length > 0 ? (
              items.map((item) => (
                <ProductRow
                  key={item.id}
                  item={item}
                  columns={columns}
                  onRefreshAudit={onRefreshAudit}
                  onAskManager={onAskManager}
                  onCreateTask={onCreateTask}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="py-14 text-center text-xs text-slate-500 dark:text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <SearchX className="h-8 w-8 text-slate-400 dark:text-slate-600 stroke-[1.5]" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      No products match your filters
                    </span>
                    <p className="max-w-xs text-slate-400 dark:text-slate-500">
                      Try adjusting your search terms or clearing active filters to see more product audits.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="mt-2 text-xs"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-4 py-2.5 dark:border-slate-800/80 dark:bg-slate-950/40 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{startItem}</span> to{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{endItem}</span> of{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{totalItems}</span> products
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Page Size Selector */}
            <div className="flex items-center gap-1.5">
              <span>Per page:</span>
              <select
                aria-label="Items per page"
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="rounded border border-slate-200 bg-white py-1 px-1.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="h-7 px-2 text-xs cursor-pointer disabled:cursor-not-allowed"
              >
                Previous
              </Button>

              <span className="px-2 text-xs font-mono">
                {currentPage} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="h-7 px-2 text-xs cursor-pointer disabled:cursor-not-allowed"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
