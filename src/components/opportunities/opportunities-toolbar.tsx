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
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import type {
  OpportunityType,
  OpportunityPriority,
  OpportunitySourceAgent,
  OpportunityStatus,
  OpportunityEntityType,
} from '@/data/mock-opportunities';

export interface OpportunitiesFilterState {
  search: string;
  type: 'all' | OpportunityType;
  priority: 'all' | OpportunityPriority;
  agent: 'all' | OpportunitySourceAgent;
  status: 'all' | OpportunityStatus;
  entity: 'all' | OpportunityEntityType;
}

export interface OpportunitiesColumnVisibilityState {
  opportunity: boolean;
  priority: boolean;
  type: boolean;
  entity: boolean;
  potential: boolean;
  source: boolean;
  status: boolean;
  updated: boolean;
  actions: boolean;
}

export interface OpportunitiesToolbarProps {
  filters: OpportunitiesFilterState;
  onFilterChange: (filters: OpportunitiesFilterState) => void;
  onResetFilters: () => void;
  viewMode: 'table' | 'cards';
  onViewModeChange: (mode: 'table' | 'cards') => void;
  columnVisibility: OpportunitiesColumnVisibilityState;
  onToggleColumn: (col: keyof OpportunitiesColumnVisibilityState) => void;
  activeFilterCount: number;
  totalFilteredCount: number;
  className?: string;
}

export function OpportunitiesToolbar({
  filters,
  onFilterChange,
  onResetFilters,
  viewMode,
  onViewModeChange,
  columnVisibility,
  onToggleColumn,
  activeFilterCount,
  totalFilteredCount,
  className,
}: OpportunitiesToolbarProps) {
  const { showToast } = useToast();
  const [columnsMenuOpen, setColumnsMenuOpen] = React.useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const columnsRef = React.useRef<HTMLDivElement>(null);

  // Close columns menu on outside click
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
      description: `Downloading report for ${totalFilteredCount} filtered opportunities...`,
      type: 'info',
    });
  };

  const updateFilter = <K extends keyof OpportunitiesFilterState>(
    key: K,
    val: OpportunitiesFilterState[K]
  ) => {
    onFilterChange({
      ...filters,
      [key]: val,
    });
  };

  const clearSingleFilter = (key: keyof OpportunitiesFilterState) => {
    onFilterChange({
      ...filters,
      [key]: (key === 'search' ? '' : 'all') as OpportunitiesFilterState[typeof key],
    });
  };

  // Build active chips
  const activeChips: { key: keyof OpportunitiesFilterState; label: string }[] = [];
  if (filters.search) activeChips.push({ key: 'search', label: `Search: "${filters.search}"` });
  if (filters.type !== 'all') activeChips.push({ key: 'type', label: `Type: ${filters.type}` });
  if (filters.priority !== 'all') activeChips.push({ key: 'priority', label: `Priority: ${filters.priority}` });
  if (filters.agent !== 'all') activeChips.push({ key: 'agent', label: `Agent: ${filters.agent}` });
  if (filters.status !== 'all') activeChips.push({ key: 'status', label: `Status: ${filters.status}` });
  if (filters.entity !== 'all') activeChips.push({ key: 'entity', label: `Entity: ${filters.entity}` });

  return (
    <div className={cn('space-y-2', className)}>
      {/* Unified Single Horizontal Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        {/* Left: Search + Desktop Inline Dropdowns */}
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          {/* Search Input */}
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search opportunities..."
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
            <div className="w-[110px]">
              <Select
                value={filters.type}
                onChange={(e) => updateFilter('type', e.target.value as OpportunitiesFilterState['type'])}
                aria-label="Filter by Type"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Type</option>
                <option value="Keyword">Keyword</option>
                <option value="Content">Content</option>
                <option value="Product SEO">Product SEO</option>
                <option value="Internal Linking">Internal Linking</option>
                <option value="Competitor Gap">Competitor Gap</option>
                <option value="Ranking">Ranking</option>
                <option value="Technical">Technical</option>
              </Select>
            </div>

            {/* Priority */}
            <div className="w-[105px]">
              <Select
                value={filters.priority}
                onChange={(e) => updateFilter('priority', e.target.value as OpportunitiesFilterState['priority'])}
                aria-label="Filter by Priority"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Priority</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </div>

            {/* Agent / Source */}
            <div className="w-[125px]">
              <Select
                value={filters.agent}
                onChange={(e) => updateFilter('agent', e.target.value as OpportunitiesFilterState['agent'])}
                aria-label="Filter by Agent"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Agent</option>
                <option value="Keyword Intelligence">Keyword Intel</option>
                <option value="Rank Checker">Rank Checker</option>
                <option value="Product SEO">Product SEO</option>
                <option value="Competitor Intelligence">Competitor Intel</option>
                <option value="SEO Manager">SEO Manager</option>
                <option value="Technical SEO">Technical SEO</option>
                <option value="Content Intelligence">Content Intel</option>
              </Select>
            </div>

            {/* Status */}
            <div className="w-[110px]">
              <Select
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value as OpportunitiesFilterState['status'])}
                aria-label="Filter by Status"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Status</option>
                <option value="New">New</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Planned">Planned</option>
                <option value="Task Created">Task Created</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Dismissed">Dismissed</option>
              </Select>
            </div>

            {/* Entity */}
            <div className="w-[105px]">
              <Select
                value={filters.entity}
                onChange={(e) => updateFilter('entity', e.target.value as OpportunitiesFilterState['entity'])}
                aria-label="Filter by Entity"
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">Entity</option>
                <option value="Keyword">Keyword</option>
                <option value="Product">Product</option>
                <option value="Collection">Collection</option>
                <option value="Page">Page</option>
                <option value="Competitor">Competitor</option>
                <option value="URL">URL</option>
                <option value="Cluster">Cluster</option>
                <option value="Site">Site</option>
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

        {/* Right: View Mode + Columns + Export */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* View mode toggle */}
          <div className="flex items-center rounded-md border border-slate-200 p-0.5 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              aria-label="Table view"
              className={cn(
                'flex h-7 items-center gap-1 rounded px-2 text-xs font-medium transition-colors cursor-pointer',
                viewMode === 'table'
                  ? 'bg-white shadow-2xs text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              )}
            >
              <TableIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              aria-label="Cards view"
              className={cn(
                'flex h-7 items-center gap-1 rounded px-2 text-xs font-medium transition-colors cursor-pointer',
                viewMode === 'cards'
                  ? 'bg-white shadow-2xs text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>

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
                    { key: 'entity' as const, label: 'Affected Entity' },
                    { key: 'potential' as const, label: 'Potential' },
                    { key: 'source' as const, label: 'Source Agent' },
                    { key: 'status' as const, label: 'Status' },
                    { key: 'updated' as const, label: 'Updated' },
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
              onChange={(e) => updateFilter('type', e.target.value as OpportunitiesFilterState['type'])}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Types</option>
              <option value="Keyword">Keyword</option>
              <option value="Content">Content</option>
              <option value="Product SEO">Product SEO</option>
              <option value="Internal Linking">Internal Linking</option>
              <option value="Competitor Gap">Competitor Gap</option>
              <option value="Ranking">Ranking</option>
              <option value="Technical">Technical</option>
            </Select>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Priority</label>
            <Select
              value={filters.priority}
              onChange={(e) => updateFilter('priority', e.target.value as OpportunitiesFilterState['priority'])}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-400 block mb-1">Status</label>
            <Select
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value as OpportunitiesFilterState['status'])}
              className="h-8 text-xs py-1"
            >
              <option value="all">All Status</option>
              <option value="New">New</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Planned">Planned</option>
              <option value="Task Created">Task Created</option>
              <option value="Completed">Completed</option>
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
