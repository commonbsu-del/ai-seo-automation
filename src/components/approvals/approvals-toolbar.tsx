import React from 'react';
import { Search, Filter, X, ChevronDown, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ApprovalsFilterState {
  search: string;
  changeType: string; // 'all' | ApprovalChangeType
  priority: string; // 'all' | ApprovalPriority
  entity: string; // 'all' | ApprovalEntityType
  source: string; // 'all' | string
}

interface ApprovalsToolbarProps {
  filters: ApprovalsFilterState;
  onFilterChange: (filters: ApprovalsFilterState) => void;
  onExport?: () => void;
  totalResults: number;
}

export function ApprovalsToolbar({
  filters,
  onFilterChange,
  onExport,
  totalResults,
}: ApprovalsToolbarProps) {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.changeType !== 'all' ||
    filters.priority !== 'all' ||
    filters.entity !== 'all' ||
    filters.source !== 'all';

  const clearAllFilters = () => {
    onFilterChange({
      search: '',
      changeType: 'all',
      priority: 'all',
      entity: 'all',
      source: 'all',
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#27272A] bg-[#121214] p-2.5">
        {/* Left Side: Search + Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Box */}
          <div className="relative min-w-[180px] max-w-[240px] flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              placeholder="Search approvals..."
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              className="w-full bg-[#18181B] border border-[#27272A] rounded-md pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#3F3F46]"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, search: '' })}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Change Type Select */}
          <div className="relative">
            <select
              value={filters.changeType}
              onChange={(e) => onFilterChange({ ...filters, changeType: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Change Type: All</option>
              <option value="SEO Title">SEO Title</option>
              <option value="Meta Description">Meta Description</option>
              <option value="Product Content">Product Content</option>
              <option value="Collection Content">Collection Content</option>
              <option value="Image ALT Text">Image ALT Text</option>
              <option value="Internal Link">Internal Link</option>
              <option value="Canonical">Canonical</option>
              <option value="Schema">Schema</option>
              <option value="Redirect">Redirect</option>
              <option value="Keyword Target">Keyword Target</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Priority Select */}
          <div className="relative">
            <select
              value={filters.priority}
              onChange={(e) => onFilterChange({ ...filters, priority: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Priority: All</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Entity Type Select */}
          <div className="relative">
            <select
              value={filters.entity}
              onChange={(e) => onFilterChange({ ...filters, entity: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Entity: All</option>
              <option value="Product">Product</option>
              <option value="Collection">Collection</option>
              <option value="Page">Page</option>
              <option value="URL">URL</option>
              <option value="Keyword">Keyword</option>
              <option value="Site">Site</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Source Select */}
          <div className="relative">
            <select
              value={filters.source}
              onChange={(e) => onFilterChange({ ...filters, source: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Source: All</option>
              <option value="Product SEO Agent">Product SEO Agent</option>
              <option value="Technical SEO Agent">Technical SEO Agent</option>
              <option value="Keyword Intelligence">Keyword Intelligence</option>
              <option value="SEO Manager">SEO Manager</option>
              <option value="Content Intelligence">Content Intelligence</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right Side: Export */}
        {onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            className="gap-1.5 text-xs h-8 border-[#27272A] bg-[#18181B] text-[#D4D4D8] hover:bg-[#27272A] hover:text-white"
          >
            <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Export</span>
          </Button>
        )}
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] text-[#71717A] mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Filtered ({totalResults}):
          </span>

          {filters.search && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Search: &quot;{filters.search}&quot;
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, search: '' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.changeType !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Type: {filters.changeType}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, changeType: 'all' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.priority !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              {filters.priority}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, priority: 'all' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.entity !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Entity: {filters.entity}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, entity: 'all' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.source !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Source: {filters.source}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, source: 'all' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11px] text-emerald-400 hover:text-emerald-300 underline underline-offset-2 ml-1 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
