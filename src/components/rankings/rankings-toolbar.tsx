"use client";

import * as React from "react";
import {
  Search,
  X,
  SlidersHorizontal,
  Download,
  Check,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { CLUSTERS_LIST } from "@/data/mock-keywords";

export interface RankingsFilterState {
  search: string;
  position: string; // "all" | "top-3" | "top-10" | "top-20" | "21-50" | "51-100" | "not-ranking"
  movement: string; // "all" | "improved" | "declined" | "no_change" | "new" | "dropped_out"
  cluster: string; // "all" | string
  intent: string; // "all" | string
  lastChecked: string; // "all" | "today" | "yesterday" | "last_7_days" | "older"
}

export interface RankingsColumnVisibilityState {
  keyword: boolean; // locked
  current: boolean; // locked
  previous: boolean;
  change: boolean;
  bestPosition: boolean;
  rankingUrl: boolean;
  cluster: boolean;
  intent: boolean;
  lastChecked: boolean;
  actions: boolean;
}

export interface RankingsToolbarProps {
  filters: RankingsFilterState;
  onFilterChange: (filters: RankingsFilterState) => void;
  onResetFilters: () => void;
  columnVisibility: RankingsColumnVisibilityState;
  onToggleColumn: (key: keyof RankingsColumnVisibilityState) => void;
  activeFilterCount: number;
  totalFilteredCount: number;
  className?: string;
}

export function RankingsToolbar({
  filters,
  onFilterChange,
  onResetFilters,
  columnVisibility,
  onToggleColumn,
  activeFilterCount,
  totalFilteredCount,
  className,
}: RankingsToolbarProps) {
  const { showToast } = useToast();
  const [columnsOpen, setColumnsOpen] = React.useState(false);
  const columnsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (columnsRef.current && !columnsRef.current.contains(e.target as Node)) {
        setColumnsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleExport = () => {
    showToast({
      title: "Export Ready",
      description: `Exported ${totalFilteredCount} ranking records to CSV.`,
      type: "success",
    });
  };

  const handleFieldChange = (field: keyof RankingsFilterState, value: string) => {
    onFilterChange({
      ...filters,
      [field]: value,
    });
  };

  const clearSingleFilter = (field: keyof RankingsFilterState) => {
    handleFieldChange(field, field === "search" ? "" : "all");
  };

  const columnsList: { key: keyof RankingsColumnVisibilityState; label: string; locked?: boolean }[] = [
    { key: "keyword", label: "Keyword", locked: true },
    { key: "current", label: "Current Position", locked: true },
    { key: "previous", label: "Previous Position" },
    { key: "change", label: "Position Change" },
    { key: "bestPosition", label: "Best Historical Rank" },
    { key: "rankingUrl", label: "Ranking URL" },
    { key: "cluster", label: "Topical Cluster" },
    { key: "intent", label: "Search Intent" },
    { key: "lastChecked", label: "Last Checked Timestamp" },
  ];

  return (
    <div className={cn("space-y-2.5", className)}>
      {/* Primary Toolbar Line */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-white p-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        {/* Left: Search & Filter Dropdowns */}
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          {/* Search Box */}
          <div className="relative min-w-[180px] sm:w-56">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              aria-label="Search keywords or URLs"
              value={filters.search}
              onChange={(e) => handleFieldChange("search", e.target.value)}
              placeholder="Search keyword, URL, cluster..."
              className="h-8 w-full rounded-md border border-slate-200 bg-slate-50/50 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => clearSingleFilter("search")}
                aria-label="Clear search"
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Position Filter */}
          <div className="w-28 sm:w-32">
            <Select
              value={filters.position}
              onChange={(e) => handleFieldChange("position", e.target.value)}
              aria-label="Filter by Position"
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

          {/* Movement Filter */}
          <div className="w-30 sm:w-34">
            <Select
              value={filters.movement}
              onChange={(e) => handleFieldChange("movement", e.target.value)}
              aria-label="Filter by Movement"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Movement</option>
              <option value="improved">Improved (↑)</option>
              <option value="declined">Declined (↓)</option>
              <option value="no_change">No Change (—)</option>
              <option value="new">New Ranking</option>
              <option value="dropped_out">Dropped Out</option>
            </Select>
          </div>

          {/* Cluster Filter */}
          <div className="w-32 sm:w-36">
            <Select
              value={filters.cluster}
              onChange={(e) => handleFieldChange("cluster", e.target.value)}
              aria-label="Filter by Cluster"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Clusters</option>
              {CLUSTERS_LIST.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          {/* Intent Filter */}
          <div className="w-28 sm:w-32">
            <Select
              value={filters.intent}
              onChange={(e) => handleFieldChange("intent", e.target.value)}
              aria-label="Filter by Intent"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Intent</option>
              <option value="transactional">Transactional</option>
              <option value="commercial">Commercial</option>
              <option value="informational">Informational</option>
              <option value="navigational">Navigational</option>
            </Select>
          </div>

          {/* Last Checked Filter */}
          <div className="w-28 sm:w-32">
            <Select
              value={filters.lastChecked}
              onChange={(e) => handleFieldChange("lastChecked", e.target.value)}
              aria-label="Filter by Last Checked"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Checked</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="older">Older</option>
            </Select>
          </div>
        </div>

        {/* Right: Columns & Export */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Columns Popover Dropdown */}
          <div ref={columnsRef} className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setColumnsOpen((prev) => !prev)}
              aria-label="Customize table columns"
              className="h-8 text-xs"
              leftIcon={<SlidersHorizontal className="h-3 w-3" />}
              rightIcon={<ChevronDown className="h-3 w-3 opacity-60" />}
            >
              Columns
            </Button>

            {columnsOpen && (
              <div className="absolute right-0 top-full z-30 mt-1 w-52 rounded-md border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-50 zoom-in-95">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block px-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
                  Toggle Columns
                </span>
                <div className="mt-1 space-y-0.5">
                  {columnsList.map((col) => {
                    const isVisible = columnVisibility[col.key];
                    return (
                      <button
                        key={col.key}
                        type="button"
                        disabled={col.locked}
                        onClick={() => onToggleColumn(col.key)}
                        className={cn(
                          "flex w-full items-center justify-between rounded px-2 py-1 text-xs transition-colors text-left",
                          col.locked
                            ? "cursor-not-allowed opacity-60"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800"
                        )}
                      >
                        <span className="text-slate-700 dark:text-slate-300">
                          {col.label}
                        </span>
                        {isVisible && <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Export Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="h-8 text-xs"
            leftIcon={<Download className="h-3 w-3" />}
          >
            Export
          </Button>
        </div>
      </div>

      {/* Active Filters Row */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-medium text-[11px] mr-1">
            Active Filters ({activeFilterCount}):
          </span>

          {filters.search && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Query: &ldquo;{filters.search}&rdquo;
              <button
                type="button"
                onClick={() => clearSingleFilter("search")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.position !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Pos: {filters.position}
              <button
                type="button"
                onClick={() => clearSingleFilter("position")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.movement !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 capitalize">
              Move: {filters.movement.replace("_", " ")}
              <button
                type="button"
                onClick={() => clearSingleFilter("movement")}
                className="hover:text-blue-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.cluster !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Cluster: {filters.cluster}
              <button
                type="button"
                onClick={() => clearSingleFilter("cluster")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.intent !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200 capitalize">
              Intent: {filters.intent}
              <button
                type="button"
                onClick={() => clearSingleFilter("intent")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.lastChecked !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200 capitalize">
              Checked: {filters.lastChecked.replace("_", " ")}
              <button
                type="button"
                onClick={() => clearSingleFilter("lastChecked")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-6 px-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
          >
            Clear All
          </Button>
        </div>
      )}
    </div>
  );
}
