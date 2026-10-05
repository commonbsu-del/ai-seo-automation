'use client';

import * as React from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  Download,
  Filter,
  Check,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import type { CompetitorType, CompetitorStatus } from '@/data/mock-competitors';

export interface CompetitorsFilterState {
  search: string;
  type: 'all' | CompetitorType;
  status: 'all' | CompetitorStatus;
  activity: 'all' | 'changes' | 'gain' | 'loss' | 'sitemap_signal' | 'no_major';
}

export interface CompetitorsColumnVisibilityState {
  competitor: boolean;
  type: boolean;
  rankingKeywords: boolean;
  top3: boolean;
  top10: boolean;
  keywordGaps: boolean;
  recentChanges: boolean;
  lastChecked: boolean;
  actions: boolean;
}

export interface CompetitorsToolbarProps {
  filters: CompetitorsFilterState;
  onFilterChange: (filters: CompetitorsFilterState) => void;
  onResetFilters: () => void;
  columnVisibility: CompetitorsColumnVisibilityState;
  onToggleColumn: (col: keyof CompetitorsColumnVisibilityState) => void;
  activeFilterCount: number;
  totalFilteredCount: number;
  className?: string;
}

export function CompetitorsToolbar({
  filters,
  onFilterChange,
  onResetFilters,
  columnVisibility,
  onToggleColumn,
  activeFilterCount,
  totalFilteredCount,
  className,
}: CompetitorsToolbarProps) {
  const { showToast } = useToast();
  const [columnsMenuOpen, setColumnsMenuOpen] = React.useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const columnsRef = React.useRef<HTMLDivElement>(null);

  // Close columns on click outside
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
      title: 'Export Queued',
      description: `Downloading report for ${totalFilteredCount} filtered competitors...`,
      type: 'info',
    });
  };

  const updateFilter = <K extends keyof CompetitorsFilterState>(
    key: K,
    val: CompetitorsFilterState[K]
  ) => {
    onFilterChange({
      ...filters,
      [key]: val,
    });
  };

  const clearSingleFilter = (key: keyof CompetitorsFilterState) => {
    onFilterChange({
      ...filters,
      [key]: (key === 'search' ? '' : 'all') as CompetitorsFilterState[typeof key],
    });
  };

  // Build active filter chips
  const activeChips: { key: keyof CompetitorsFilterState; label: string }[] = [];
  if (filters.search) {
    activeChips.push({ key: 'search', label: `Search: "${filters.search}"` });
  }
  if (filters.type !== 'all') {
    activeChips.push({ key: 'type', label: `Type: ${filters.type}` });
  }
  if (filters.status !== 'all') {
    activeChips.push({ key: 'status', label: `Status: ${filters.status}` });
  }
  if (filters.activity !== 'all') {
    const activityLabels: Record<string, string> = {
      changes: 'Activity: Changes Detected',
      gain: 'Activity: Ranking Gains',
      loss: 'Activity: Ranking Losses',
      sitemap_signal: 'Activity: Sitemap Signals',
      no_major: 'Activity: No Major Changes',
    };
    activeChips.push({
      key: 'activity',
      label: activityLabels[filters.activity] || filters.activity,
    });
  }

  return (
    <div className={cn('space-y-2', className)}>
      {/* Unified Single Horizontal Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        {/* Left: Search + Desktop Inline Dropdowns */}
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          {/* Search Input */}
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search competitors, domains..."
              className="h-8 w-full rounded-md border border-slate-200/80 bg-slate-50/50 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => clearSingleFilter('search')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Desktop Filter Dropdowns (Horizontal inline) */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            {/* Type */}
            <div className="w-[125px]">
              <Select
                value={filters.type}
                onChange={(e) => updateFilter('type', e.target.value as CompetitorsFilterState['type'])}
                aria-label="Filter by Type"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Type</option>
                <option value="Direct Competitor">Direct Competitor</option>
                <option value="Marketplace">Marketplace</option>
                <option value="Brand">Brand</option>
                <option value="Local Competitor">Local Competitor</option>
                <option value="Other">Other</option>
              </Select>
            </div>

            {/* Status */}
            <div className="w-[100px]">
              <Select
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value as CompetitorsFilterState['status'])}
                aria-label="Filter by Status"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Status</option>
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
              </Select>
            </div>

            {/* Activity */}
            <div className="w-[140px]">
              <Select
                value={filters.activity}
                onChange={(e) => updateFilter('activity', e.target.value as CompetitorsFilterState['activity'])}
                aria-label="Filter by Activity"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Activity</option>
                <option value="changes">Changes Detected</option>
                <option value="gain">Ranking Gains</option>
                <option value="loss">Ranking Losses</option>
                <option value="sitemap_signal">Sitemap Signals</option>
                <option value="no_major">No Major Changes</option>
              </Select>
            </div>
          </div>

          {/* Mobile/Tablet Filter Button Toggle */}
          <div className="lg:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={cn(
                'h-8 text-xs gap-1.5 cursor-pointer',
                activeFilterCount > 0 && 'border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400'
              )}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Right: Columns + Export */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Columns menu */}
          <div className="relative" ref={columnsRef}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setColumnsMenuOpen((prev) => !prev)}
              className="h-8 text-xs gap-1.5 cursor-pointer text-slate-600 dark:text-slate-300"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Columns</span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </Button>

            {columnsMenuOpen && (
              <div className="absolute right-0 z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80 text-left">
                <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 px-2 py-1 mb-1 border-b border-slate-100 dark:border-slate-800">
                  Toggle Columns
                </div>
                <div className="space-y-0.5 max-h-56 overflow-y-auto">
                  {[
                    { key: 'type' as const, label: 'Type' },
                    { key: 'rankingKeywords' as const, label: 'Ranking Keywords' },
                    { key: 'top3' as const, label: 'Top 3' },
                    { key: 'top10' as const, label: 'Top 10' },
                    { key: 'keywordGaps' as const, label: 'Keyword Gaps' },
                    { key: 'recentChanges' as const, label: 'Recent Changes' },
                    { key: 'lastChecked' as const, label: 'Last Checked' },
                  ].map((col) => (
                    <label
                      key={col.key}
                      className="flex items-center justify-between px-2 py-1 rounded text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>{col.label}</span>
                      <button
                        type="button"
                        onClick={() => onToggleColumn(col.key)}
                        className={cn(
                          'flex h-3.5 w-3.5 items-center justify-center rounded border transition-colors',
                          columnVisibility[col.key]
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 dark:border-slate-700'
                        )}
                      >
                        {columnVisibility[col.key] && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </button>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Export button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="h-8 text-xs gap-1.5 cursor-pointer text-slate-600 dark:text-slate-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Mobile Filters Dropdown Expand */}
      {mobileFiltersOpen && (
        <div className="lg:hidden p-3 rounded-lg border border-slate-200/90 bg-slate-50/70 dark:border-slate-800/90 dark:bg-slate-900/90 grid grid-cols-2 sm:grid-cols-3 gap-2 animate-in fade-in-80">
          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Type</label>
            <Select
              value={filters.type}
              onChange={(e) => updateFilter('type', e.target.value as CompetitorsFilterState['type'])}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Types</option>
              <option value="Direct Competitor">Direct Competitor</option>
              <option value="Marketplace">Marketplace</option>
              <option value="Brand">Brand</option>
              <option value="Local Competitor">Local Competitor</option>
            </Select>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Status</label>
            <Select
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value as CompetitorsFilterState['status'])}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
            </Select>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Activity</label>
            <Select
              value={filters.activity}
              onChange={(e) => updateFilter('activity', e.target.value as CompetitorsFilterState['activity'])}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Activity</option>
              <option value="changes">Changes Detected</option>
              <option value="gain">Ranking Gains</option>
              <option value="loss">Ranking Losses</option>
              <option value="sitemap_signal">Sitemap Signals</option>
            </Select>
          </div>
        </div>
      )}

      {/* Active Filter Chips Row (Only when filters exist) */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-0.5 animate-in fade-in-50">
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mr-0.5">
            Active:
          </span>
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => clearSingleFilter(chip.key)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-0.5 cursor-pointer"
                aria-label={`Remove filter ${chip.label}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
