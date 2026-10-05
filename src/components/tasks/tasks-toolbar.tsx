import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Filter,
  X,
  LayoutList,
  Kanban,
  Columns,
  Download,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  TaskPriority,
  TaskStatus,
  TaskType,
  TaskEntityType,
} from '@/data/mock-tasks';

export interface TasksFilterState {
  search: string;
  priority: string; // 'all' | TaskPriority
  status: string; // 'all' | TaskStatus | 'overdue'
  assignee: string; // 'all' | 'Akhil' | 'SEO Team' | ...
  type: string; // 'all' | TaskType
  entity: string; // 'all' | TaskEntityType
  dueDate: string; // 'all' | 'today' | 'tomorrow' | 'overdue' | 'week'
}

export interface TasksColumnVisibility {
  task: boolean;
  priority: boolean;
  status: boolean;
  assignee: boolean;
  entity: boolean;
  source: boolean;
  dueDate: boolean;
  updated: boolean;
  actions: boolean;
}

interface TasksToolbarProps {
  viewMode: 'list' | 'board';
  onViewModeChange: (mode: 'list' | 'board') => void;
  filters: TasksFilterState;
  onFilterChange: (filters: TasksFilterState) => void;
  columns: TasksColumnVisibility;
  onColumnToggle: (columnKey: keyof TasksColumnVisibility) => void;
  onExport?: () => void;
  totalResults: number;
}

export function TasksToolbar({
  viewMode,
  onViewModeChange,
  filters,
  onFilterChange,
  columns,
  onColumnToggle,
  onExport,
  totalResults,
}: TasksToolbarProps) {
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);
  const columnsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (columnsRef.current && !columnsRef.current.contains(e.target as Node)) {
        setColumnsMenuOpen(false);
      }
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setColumnsMenuOpen(false);
    });
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.priority !== 'all' ||
    filters.status !== 'all' ||
    filters.assignee !== 'all' ||
    filters.type !== 'all' ||
    filters.entity !== 'all' ||
    filters.dueDate !== 'all';

  const clearAllFilters = () => {
    onFilterChange({
      search: '',
      priority: 'all',
      status: 'all',
      assignee: 'all',
      type: 'all',
      entity: 'all',
      dueDate: 'all',
    });
  };

  return (
    <div className="space-y-2.5">
      {/* Primary Horizontal Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#27272A] bg-[#121214] p-2.5">
        {/* Left Side: Search + Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Box */}
          <div className="relative min-w-[180px] max-w-[240px] flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              className="w-full bg-[#18181B] border border-[#27272A] rounded-md pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#3F3F46] focus:ring-1 focus:ring-[#3F3F46]"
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

          {/* Status Select */}
          <div className="relative">
            <select
              value={filters.status}
              onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Status: All</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Blocked">Blocked</option>
              <option value="Completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Assignee Select */}
          <div className="relative">
            <select
              value={filters.assignee}
              onChange={(e) => onFilterChange({ ...filters, assignee: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Assignee: All</option>
              <option value="Akhil">Akhil</option>
              <option value="SEO Team">SEO Team</option>
              <option value="Content Team">Content Team</option>
              <option value="Product SEO Agent">Product SEO Agent</option>
              <option value="Technical SEO Agent">Technical SEO Agent</option>
              <option value="Unassigned">Unassigned</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Type Select */}
          <div className="relative">
            <select
              value={filters.type}
              onChange={(e) => onFilterChange({ ...filters, type: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Type: All</option>
              <option value="Keyword">Keyword</option>
              <option value="Content">Content</option>
              <option value="Product SEO">Product SEO</option>
              <option value="Internal Linking">Internal Linking</option>
              <option value="Competitor">Competitor</option>
              <option value="Ranking">Ranking</option>
              <option value="Technical">Technical</option>
              <option value="Reporting">Reporting</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Entity Select */}
          <div className="relative">
            <select
              value={filters.entity}
              onChange={(e) => onFilterChange({ ...filters, entity: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Entity: All</option>
              <option value="Collection">Collection</option>
              <option value="Product">Product</option>
              <option value="Keyword">Keyword</option>
              <option value="Page">Page</option>
              <option value="Competitor">Competitor</option>
              <option value="URL">URL</option>
              <option value="Cluster">Cluster</option>
              <option value="Site">Site</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Due Date Select */}
          <div className="relative">
            <select
              value={filters.dueDate}
              onChange={(e) => onFilterChange({ ...filters, dueDate: e.target.value })}
              className="appearance-none bg-[#18181B] border border-[#27272A] rounded-md pl-2.5 pr-7 py-1.5 text-xs text-[#D4D4D8] focus:outline-none focus:border-[#3F3F46] cursor-pointer"
            >
              <option value="all">Due Date: All</option>
              <option value="today">Due Today</option>
              <option value="tomorrow">Due Tomorrow</option>
              <option value="overdue">Overdue</option>
              <option value="week">Due This Week</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#71717A] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right Side: View Toggle + Columns Menu + Export */}
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center rounded-md border border-[#27272A] bg-[#18181B] p-0.5">
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#27272A] text-white shadow-xs'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('board')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-[#27272A] text-white shadow-xs'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
          </div>

          {/* Columns Dropdown (in List mode) */}
          {viewMode === 'list' && (
            <div className="relative" ref={columnsRef}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setColumnsMenuOpen((prev) => !prev)}
                className="gap-1.5 text-xs h-8 border-[#27272A] bg-[#18181B] text-[#D4D4D8] hover:bg-[#27272A] hover:text-white"
              >
                <Columns className="w-3.5 h-3.5 text-[#A1A1AA]" />
                <span>Columns</span>
              </Button>

              {columnsMenuOpen && (
                <div className="absolute right-0 z-50 mt-1 w-44 rounded-lg border border-[#27272A] bg-[#18181B] p-2 text-xs shadow-xl space-y-1.5 animate-in fade-in-80">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] px-1 pb-1 border-b border-[#27272A]">
                    Toggle Columns
                  </div>
                  {(
                    [
                      { key: 'priority', label: 'Priority' },
                      { key: 'status', label: 'Status' },
                      { key: 'assignee', label: 'Assignee' },
                      { key: 'entity', label: 'Related Entity' },
                      { key: 'source', label: 'Source' },
                      { key: 'dueDate', label: 'Due Date' },
                      { key: 'updated', label: 'Updated' },
                    ] as const
                  ).map((col) => (
                    <label
                      key={col.key}
                      className="flex items-center gap-2 px-1.5 py-1 rounded hover:bg-[#27272A] text-[#D4D4D8] hover:text-white cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={columns[col.key]}
                        onChange={() => onColumnToggle(col.key)}
                        className="rounded border-[#3F3F46] bg-[#121214] text-emerald-500 focus:ring-0"
                      />
                      <span>{col.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Export Button */}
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

          {filters.status !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Status: {filters.status}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, status: 'all' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.assignee !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Assignee: {filters.assignee}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, assignee: 'all' })}
                className="hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.type !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Type: {filters.type}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, type: 'all' })}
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

          {filters.dueDate !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#18181B] border border-[#27272A] text-white">
              Due: {filters.dueDate}
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, dueDate: 'all' })}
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
