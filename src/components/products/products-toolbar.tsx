'use client';

import * as React from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  Download,
  Check,
  ChevronDown,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import type { ProductCategory, ProductHealthTier } from '@/data/mock-products';

export type ProductHealthFilterValue = 'all' | ProductHealthTier;

export interface ProductsFilterState {
  search: string;
  health: ProductHealthFilterValue;
  severity: string; // 'all' | 'critical' | 'high' | 'medium' | 'low' | 'no_issues'
  category: string; // 'all' | ProductCategory
  position: string; // 'all' | 'top-3' | 'top-10' | 'top-20' | '21-50' | '51-100' | 'not-ranking'
  lastAudit: string; // 'all' | 'today' | 'last_7_days' | 'last_30_days' | 'older' | 'never'
}

export interface ProductsColumnVisibilityState {
  product: boolean; // locked
  seoHealth: boolean; // locked
  mainKeyword: boolean;
  position: boolean;
  issues: boolean;
  category: boolean;
  lastAudit: boolean;
  searchVolume: boolean;
  actions: boolean;
}

export interface ProductsToolbarProps {
  filters: ProductsFilterState;
  onFilterChange: (filters: ProductsFilterState) => void;
  onResetFilters: () => void;
  columnVisibility: ProductsColumnVisibilityState;
  onToggleColumn: (key: keyof ProductsColumnVisibilityState) => void;
  activeFilterCount: number;
  totalFilteredCount: number;
  className?: string;
}

const CATEGORIES: ProductCategory[] = [
  'Sofas',
  'Sofa Beds',
  'L Shape Sofas',
  'Recliners',
  'Accent Chairs',
  'Beds',
  'Dining',
  'Ottomans',
];

export function ProductsToolbar({
  filters,
  onFilterChange,
  onResetFilters,
  columnVisibility,
  onToggleColumn,
  activeFilterCount,
  totalFilteredCount,
  className,
}: ProductsToolbarProps) {
  const { showToast } = useToast();
  const [columnsMenuOpen, setColumnsMenuOpen] = React.useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const columnsRef = React.useRef<HTMLDivElement>(null);

  // Close columns dropdown on outside click
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (columnsRef.current && !columnsRef.current.contains(e.target as Node)) {
        setColumnsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExport = () => {
    showToast({
      title: 'Exporting Products',
      description: `Downloading ${totalFilteredCount} filtered products as CSV...`,
      type: 'info',
    });
  };

  const updateFilter = <K extends keyof ProductsFilterState>(key: K, val: ProductsFilterState[K]) => {
    onFilterChange({
      ...filters,
      [key]: val,
    });
  };

  const clearSingleFilter = (key: keyof ProductsFilterState) => {
    onFilterChange({
      ...filters,
      [key]: (key === 'search' ? '' : 'all') as ProductsFilterState[typeof key],
    });
  };

  // Determine active chips for the pill bar
  const activeChips: { key: keyof ProductsFilterState; label: string }[] = [];
  if (filters.health !== 'all') {
    const labels: Record<string, string> = {
      healthy: 'Health: Healthy',
      needs_attention: 'Health: Needs Attention',
      critical: 'Health: Critical',
      not_audited: 'Health: Not Audited',
    };
    activeChips.push({ key: 'health', label: labels[filters.health] || filters.health });
  }
  if (filters.severity !== 'all') {
    const labels: Record<string, string> = {
      critical: 'Severity: Critical',
      high: 'Severity: High',
      medium: 'Severity: Medium',
      low: 'Severity: Low',
      no_issues: 'Severity: No Issues',
    };
    activeChips.push({ key: 'severity', label: labels[filters.severity] || filters.severity });
  }
  if (filters.category !== 'all') {
    activeChips.push({ key: 'category', label: `Category: ${filters.category}` });
  }
  if (filters.position !== 'all') {
    const labels: Record<string, string> = {
      'top-3': 'Position: Top 3',
      'top-10': 'Position: Top 10',
      'top-20': 'Position: Top 20',
      '21-50': 'Position: 21–50',
      '51-100': 'Position: 51–100',
      'not-ranking': 'Position: Not Ranking',
    };
    activeChips.push({ key: 'position', label: labels[filters.position] || filters.position });
  }
  if (filters.lastAudit !== 'all') {
    const labels: Record<string, string> = {
      today: 'Audit: Today',
      last_7_days: 'Audit: Last 7 Days',
      last_30_days: 'Audit: Last 30 Days',
      older: 'Audit: Older',
      never: 'Audit: Never',
    };
    activeChips.push({ key: 'lastAudit', label: labels[filters.lastAudit] || filters.lastAudit });
  }

  return (
    <div className={cn('space-y-2', className)}>
      {/* Unified Single Horizontal Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        {/* Left: Search + Desktop Dropdowns */}
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          {/* Search Input (Widest control) */}
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs md:max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              aria-label="Search products"
              placeholder="Search products, keywords..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="h-8 w-full rounded-md border border-slate-200/80 bg-slate-50/50 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => clearSingleFilter('search')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Desktop Filter Dropdowns (Horizontal inline) */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            {/* Health Filter */}
            <div className="w-[110px]">
              <Select
                value={filters.health}
                onChange={(e) => updateFilter('health', e.target.value as ProductHealthFilterValue)}
                aria-label="Filter by Health"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Health</option>
                <option value="healthy">Healthy (80–100)</option>
                <option value="needs_attention">Needs Attention (50–79)</option>
                <option value="critical">Critical (0–49)</option>
                <option value="not_audited">Not Audited</option>
              </Select>
            </div>

            {/* Severity Filter */}
            <div className="w-[110px]">
              <Select
                value={filters.severity}
                onChange={(e) => updateFilter('severity', e.target.value)}
                aria-label="Filter by Severity"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Severity</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="no_issues">No Issues</option>
              </Select>
            </div>

            {/* Category Filter */}
            <div className="w-[115px]">
              <Select
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
                aria-label="Filter by Category"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </div>

            {/* Position Filter */}
            <div className="w-[110px]">
              <Select
                value={filters.position}
                onChange={(e) => updateFilter('position', e.target.value)}
                aria-label="Filter by Position"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Position</option>
                <option value="top-3">Top 3</option>
                <option value="top-10">Top 10</option>
                <option value="top-20">Top 20</option>
                <option value="21-50">21–50</option>
                <option value="51-100">51–100</option>
                <option value="not-ranking">Not Ranking</option>
              </Select>
            </div>

            {/* Last Audit Filter */}
            <div className="w-[115px]">
              <Select
                value={filters.lastAudit}
                onChange={(e) => updateFilter('lastAudit', e.target.value)}
                aria-label="Filter by Last Audit"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Last Audit</option>
                <option value="today">Today</option>
                <option value="last_7_days">Last 7 Days</option>
                <option value="last_30_days">Last 30 Days</option>
                <option value="older">Older</option>
                <option value="never">Never Audited</option>
              </Select>
            </div>
          </div>

          {/* Mobile/Tablet Filter Trigger */}
          <div className="lg:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={cn(
                'h-8 text-xs gap-1.5 cursor-pointer',
                activeFilterCount > (filters.search ? 1 : 0) &&
                  'border-blue-500/50 bg-blue-50/50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
              )}
            >
              <Filter className="h-3 w-3" />
              <span>Filters</span>
              {activeChips.length > 0 && (
                <span className="ml-1 rounded-full bg-blue-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {activeChips.length}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Right Actions: Columns & Export */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Columns Dropdown */}
          <div className="relative" ref={columnsRef}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setColumnsMenuOpen((prev) => !prev)}
              className="gap-1.5 text-xs h-8 cursor-pointer"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span className="hidden sm:inline">Columns</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </Button>

            {columnsMenuOpen && (
              <div className="absolute right-0 z-50 mt-1 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-2 py-1 block">
                  Toggle Columns
                </span>
                <div className="space-y-0.5 mt-1">
                  {[
                    { key: 'mainKeyword' as const, label: 'Main Keyword' },
                    { key: 'position' as const, label: 'Current Position' },
                    { key: 'issues' as const, label: 'Issues Count' },
                    { key: 'category' as const, label: 'Category' },
                    { key: 'searchVolume' as const, label: 'Search Volume' },
                    { key: 'lastAudit' as const, label: 'Last Audit' },
                  ].map((col) => {
                    const isChecked = columnVisibility[col.key];
                    return (
                      <button
                        key={col.key}
                        type="button"
                        onClick={() => onToggleColumn(col.key)}
                        className="flex w-full items-center justify-between rounded px-2 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span>{col.label}</span>
                        <div
                          className={cn(
                            'flex h-3.5 w-3.5 items-center justify-center rounded border',
                            isChecked
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-300 dark:border-slate-700'
                          )}
                        >
                          {isChecked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Export button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="gap-1.5 text-xs h-8 cursor-pointer"
          >
            <Download className="h-3 w-3" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Mobile Filters Drawer/Expansion (Only on mobile/tablet when toggled) */}
      {mobileFiltersOpen && (
        <div className="lg:hidden p-3 rounded-lg border border-slate-200/90 bg-slate-50/70 dark:border-slate-800/90 dark:bg-slate-900/90 grid grid-cols-2 sm:grid-cols-3 gap-2 animate-in fade-in-80">
          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Health</label>
            <Select
              value={filters.health}
              onChange={(e) => updateFilter('health', e.target.value as ProductHealthFilterValue)}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Health</option>
              <option value="healthy">Healthy (80–100)</option>
              <option value="needs_attention">Needs Attention</option>
              <option value="critical">Critical (0–49)</option>
              <option value="not_audited">Not Audited</option>
            </Select>
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Severity</label>
            <Select
              value={filters.severity}
              onChange={(e) => updateFilter('severity', e.target.value)}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Severity</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="no_issues">No Issues</option>
            </Select>
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Category</label>
            <Select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Position</label>
            <Select
              value={filters.position}
              onChange={(e) => updateFilter('position', e.target.value)}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Positions</option>
              <option value="top-3">Top 3</option>
              <option value="top-10">Top 10</option>
              <option value="top-20">Top 20</option>
              <option value="21-50">21–50</option>
              <option value="51-100">51–100</option>
              <option value="not-ranking">Not Ranking</option>
            </Select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Last Audit</label>
            <Select
              value={filters.lastAudit}
              onChange={(e) => updateFilter('lastAudit', e.target.value)}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Audit Times</option>
              <option value="today">Today</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="older">Older</option>
              <option value="never">Never Audited</option>
            </Select>
          </div>
        </div>
      )}

      {/* Active Filter Pills Bar (ONLY shown when filters are active) */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mr-1">
            Active:
          </span>
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => clearSingleFilter(chip.key)}
                className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label={`Remove filter ${chip.label}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={onResetFilters}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
