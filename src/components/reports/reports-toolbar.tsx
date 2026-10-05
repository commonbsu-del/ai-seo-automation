'use client';

import * as React from 'react';
import { Search, X, ChevronDown, SlidersHorizontal, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ReportsFilterState {
  search: string;
  type: string;
  period: string;
  status: string;
  generatedBy: string;
}

interface ReportsToolbarProps {
  filters: ReportsFilterState;
  onFilterChange: (filters: ReportsFilterState) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  generatedByOptions: string[];
  onExportList?: () => void;
}

export function ReportsToolbar({
  filters,
  onFilterChange,
  sortBy,
  onSortChange,
  generatedByOptions,
  onExportList,
}: ReportsToolbarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const activeFiltersCount =
    (filters.type !== 'all' ? 1 : 0) +
    (filters.period !== 'all' ? 1 : 0) +
    (filters.status !== 'all' ? 1 : 0) +
    (filters.generatedBy !== 'all' ? 1 : 0);

  const handleClearAll = () => {
    onFilterChange({
      search: '',
      type: 'all',
      period: 'all',
      status: 'all',
      generatedBy: 'all',
    });
  };

  return (
    <div className="space-y-2">
      {/* ── Main Unified Toolbar Row ──────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        {/* Left: Search + Desktop Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input (280–320px) */}
          <div className="relative w-full sm:w-72 lg:w-80 shrink-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search reports..."
              value={filters.search}
              onChange={(e) =>
                onFilterChange({ ...filters, search: e.target.value })
              }
              className="h-8 w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-8 pr-7 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, search: '' })}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Desktop Filters (Hidden on Mobile) */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            {/* Type */}
            <div className="relative shrink-0">
              <select
                value={filters.type}
                onChange={(e) =>
                  onFilterChange({ ...filters, type: e.target.value })
                }
                className="h-8 text-xs pl-2.5 pr-7 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer font-medium hover:border-slate-300 dark:hover:border-slate-700 transition-colors appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                aria-label="Filter by Type"
              >
                <option value="all">Type</option>
                <option value="Monthly">Type: Monthly</option>
                <option value="Weekly">Type: Weekly</option>
                <option value="Custom">Type: Custom</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            </div>

            {/* Period */}
            <div className="relative shrink-0">
              <select
                value={filters.period}
                onChange={(e) =>
                  onFilterChange({ ...filters, period: e.target.value })
                }
                className="h-8 text-xs pl-2.5 pr-7 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer font-medium hover:border-slate-300 dark:hover:border-slate-700 transition-colors appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                aria-label="Filter by Period"
              >
                <option value="all">Period</option>
                <option value="2026-09">Period: Sep 2026</option>
                <option value="2026-08">Period: Aug 2026</option>
                <option value="2026-07">Period: Jul 2026</option>
                <option value="2026-W40">Period: Week 40</option>
                <option value="2026-W39">Period: Week 39</option>
                <option value="2026-Q3">Period: Q3 2026</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            </div>

            {/* Status */}
            <div className="relative shrink-0">
              <select
                value={filters.status}
                onChange={(e) =>
                  onFilterChange({ ...filters, status: e.target.value })
                }
                className="h-8 text-xs pl-2.5 pr-7 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer font-medium hover:border-slate-300 dark:hover:border-slate-700 transition-colors appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                aria-label="Filter by Status"
              >
                <option value="all">Status</option>
                <option value="Ready">Status: Ready</option>
                <option value="Generating">Status: Generating</option>
                <option value="Failed">Status: Failed</option>
                <option value="Archived">Status: Archived</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            </div>

            {/* Author */}
            <div className="relative shrink-0">
              <select
                value={filters.generatedBy}
                onChange={(e) =>
                  onFilterChange({ ...filters, generatedBy: e.target.value })
                }
                className="h-8 text-xs pl-2.5 pr-7 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer font-medium hover:border-slate-300 dark:hover:border-slate-700 transition-colors appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                aria-label="Filter by Author"
              >
                <option value="all">Author</option>
                {generatedByOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    Author: {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

          {/* Mobile Filter Toggle Button */}
          <div className="flex md:hidden items-center gap-1.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className={`h-8 px-2.5 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeFiltersCount > 0
                  ? 'border-blue-500/50 bg-blue-50/50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="h-4 w-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right: Sort Dropdown & Optional Export */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative shrink-0">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-8 text-xs pl-2.5 pr-7 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer font-medium hover:border-slate-300 dark:hover:border-slate-700 transition-colors appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500"
              aria-label="Sort reports"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name A–Z</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          </div>

          {onExportList && (
            <Button
              variant="outline"
              size="sm"
              onClick={onExportList}
              className="h-8 text-xs font-medium px-2.5 hidden xl:inline-flex cursor-pointer"
            >
              <Download className="h-3 w-3 mr-1" />
              <span>Export</span>
            </Button>
          )}
        </div>
      </div>

      {/* ── Mobile Collapsible Filter Drawer ─────────────────── */}
      {mobileFiltersOpen && (
        <div className="md:hidden grid grid-cols-2 gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 animate-in fade-in slide-in-from-top-1">
          {/* Type */}
          <div className="relative">
            <select
              value={filters.type}
              onChange={(e) =>
                onFilterChange({ ...filters, type: e.target.value })
              }
              className="h-8 w-full text-xs pl-2 pr-6 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 appearance-none font-medium"
            >
              <option value="all">Type</option>
              <option value="Monthly">Type: Monthly</option>
              <option value="Weekly">Type: Weekly</option>
              <option value="Custom">Type: Custom</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
          </div>

          {/* Period */}
          <div className="relative">
            <select
              value={filters.period}
              onChange={(e) =>
                onFilterChange({ ...filters, period: e.target.value })
              }
              className="h-8 w-full text-xs pl-2 pr-6 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 appearance-none font-medium"
            >
              <option value="all">Period</option>
              <option value="2026-09">Period: Sep 2026</option>
              <option value="2026-08">Period: Aug 2026</option>
              <option value="2026-07">Period: Jul 2026</option>
              <option value="2026-W40">Period: Week 40</option>
              <option value="2026-W39">Period: Week 39</option>
              <option value="2026-Q3">Period: Q3 2026</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
          </div>

          {/* Status */}
          <div className="relative">
            <select
              value={filters.status}
              onChange={(e) =>
                onFilterChange({ ...filters, status: e.target.value })
              }
              className="h-8 w-full text-xs pl-2 pr-6 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 appearance-none font-medium"
            >
              <option value="all">Status</option>
              <option value="Ready">Status: Ready</option>
              <option value="Generating">Status: Generating</option>
              <option value="Failed">Status: Failed</option>
              <option value="Archived">Status: Archived</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
          </div>

          {/* Author */}
          <div className="relative">
            <select
              value={filters.generatedBy}
              onChange={(e) =>
                onFilterChange({ ...filters, generatedBy: e.target.value })
              }
              className="h-8 w-full text-xs pl-2 pr-6 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 appearance-none font-medium"
            >
              <option value="all">Author</option>
              {generatedByOptions.map((opt) => (
                <option key={opt} value={opt}>
                  Author: {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
          </div>
        </div>
      )}

      {/* ── Active Filters Tag Row (Only rendered if filters exist) ─── */}
      {(activeFiltersCount > 0 || filters.search) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs animate-in fade-in">
          <span className="text-[11px] text-slate-400 mr-1 font-medium">Filtered by:</span>

          {filters.search && (
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300">
              Query: &quot;{filters.search}&quot;
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, search: '' })}
                className="hover:text-slate-900 dark:hover:text-white cursor-pointer ml-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.type !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-2 py-0.5 text-xs text-blue-700 dark:text-blue-300 font-medium">
              Type: {filters.type}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, type: 'all' })}
                className="hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer ml-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.period !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-2 py-0.5 text-xs text-blue-700 dark:text-blue-300 font-medium">
              Period: {filters.period}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, period: 'all' })}
                className="hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer ml-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.status !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-2 py-0.5 text-xs text-blue-700 dark:text-blue-300 font-medium">
              Status: {filters.status}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, status: 'all' })}
                className="hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer ml-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.generatedBy !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-2 py-0.5 text-xs text-blue-700 dark:text-blue-300 font-medium">
              Author: {filters.generatedBy}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, generatedBy: 'all' })}
                className="hover:text-blue-900 dark:hover:text-blue-100 cursor-pointer ml-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={handleClearAll}
            className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer ml-1"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
