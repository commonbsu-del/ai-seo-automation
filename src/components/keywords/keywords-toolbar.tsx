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

export interface FilterState {
  search: string;
  intent: string; // "all" | SearchIntent
  cluster: string; // "all" | string
  volume: string; // "all" | "10k+" | "5k-10k" | "1k-5k" | "100-1k" | "under-100"
  difficulty: string; // "all" | "easy" | "moderate" | "hard" | "very-hard"
  position: string; // "all" | "top-3" | "top-10" | "top-20" | "21-50" | "51-100" | "not-ranking"
  opportunity: string; // "all" | OpportunityLevel
}

export interface ColumnVisibilityState {
  keyword: boolean; // Always true
  volume: boolean;
  difficulty: boolean;
  cpc: boolean;
  intent: boolean;
  cluster: boolean;
  position: boolean;
  change: boolean;
  rankingUrl: boolean;
  opportunity: boolean;
  lastAnalyzed: boolean;
  actions: boolean;
}

export interface KeywordsToolbarProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onResetFilters: () => void;
  columnVisibility: ColumnVisibilityState;
  onToggleColumn: (columnKey: keyof ColumnVisibilityState) => void;
  activeFilterCount: number;
  totalFilteredCount: number;
  viewMode?: "keywords" | "clusters";
  onViewModeChange?: (mode: "keywords" | "clusters") => void;
  className?: string;
}

export function KeywordsToolbar({
  filters,
  onFilterChange,
  onResetFilters,
  columnVisibility,
  onToggleColumn,
  activeFilterCount,
  totalFilteredCount,
  viewMode = "keywords",
  onViewModeChange,
  className,
}: KeywordsToolbarProps) {
  const { showToast } = useToast();
  const [columnsOpen, setColumnsOpen] = React.useState(false);
  const columnsRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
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
      description: `Downloaded ${totalFilteredCount} keywords to CSV report.`,
      type: "success",
    });
  };

  const handleFieldChange = (field: keyof FilterState, value: string) => {
    onFilterChange({
      ...filters,
      [field]: value,
    });
  };

  const clearSingleFilter = (field: keyof FilterState) => {
    handleFieldChange(field, field === "search" ? "" : "all");
  };

  const columnsList: { key: keyof ColumnVisibilityState; label: string; locked?: boolean }[] = [
    { key: "keyword", label: "Keyword", locked: true },
    { key: "volume", label: "Search Volume" },
    { key: "difficulty", label: "Difficulty (KD)" },
    { key: "cpc", label: "Estimated CPC" },
    { key: "intent", label: "Search Intent" },
    { key: "cluster", label: "Cluster" },
    { key: "position", label: "Current Position" },
    { key: "change", label: "Position Change" },
    { key: "rankingUrl", label: "Ranking URL" },
    { key: "opportunity", label: "Opportunity Tier" },
    { key: "lastAnalyzed", label: "Last Analyzed" },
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
              aria-label="Search keywords"
              value={filters.search}
              onChange={(e) => handleFieldChange("search", e.target.value)}
              placeholder="Search keywords, URLs..."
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

          {/* Intent Filter */}
          <div className="w-28 sm:w-32">
            <Select
              value={filters.intent}
              onChange={(e) => handleFieldChange("intent", e.target.value)}
              aria-label="Filter by Intent"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Intent</option>
              <option value="informational">Informational</option>
              <option value="commercial">Commercial</option>
              <option value="transactional">Transactional</option>
              <option value="navigational">Navigational</option>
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

          {/* Volume Filter */}
          <div className="w-28 sm:w-32">
            <Select
              value={filters.volume}
              onChange={(e) => handleFieldChange("volume", e.target.value)}
              aria-label="Filter by Volume"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Volume</option>
              <option value="10k+">10K+</option>
              <option value="5k-10k">5K–10K</option>
              <option value="1k-5k">1K–5K</option>
              <option value="100-1k">100–1K</option>
              <option value="under-100">Under 100</option>
            </Select>
          </div>

          {/* Difficulty Filter */}
          <div className="w-28 sm:w-32">
            <Select
              value={filters.difficulty}
              onChange={(e) => handleFieldChange("difficulty", e.target.value)}
              aria-label="Filter by Difficulty"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Difficulty</option>
              <option value="easy">Easy (0–20)</option>
              <option value="moderate">Moderate (21–40)</option>
              <option value="hard">Hard (41–60)</option>
              <option value="very-hard">Very Hard (61+)</option>
            </Select>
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

          {/* Opportunity Filter */}
          <div className="w-30 sm:w-34">
            <Select
              value={filters.opportunity}
              onChange={(e) => handleFieldChange("opportunity", e.target.value)}
              aria-label="Filter by Opportunity"
              className="h-8 text-xs py-1"
            >
              <option value="all">All Opportunity</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="none">No Opportunity</option>
            </Select>
          </div>
        </div>

        {/* Right: View Toggle, Columns & Export */}
        <div className="flex items-center gap-2 shrink-0">
          {/* View toggle (Keywords / Clusters) */}
          {onViewModeChange && (
            <div className="flex items-center rounded-md border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => onViewModeChange("keywords")}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                  viewMode === "keywords"
                    ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                )}
              >
                Keywords
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("clusters")}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                  viewMode === "clusters"
                    ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                )}
              >
                Clusters
              </button>
            </div>
          )}

          {/* Columns Popover Dropdown */}
          <div ref={columnsRef} className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setColumnsOpen((prev) => !prev)}
              aria-label="Customize columns"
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

          {filters.intent !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 capitalize">
              Intent: {filters.intent}
              <button
                type="button"
                onClick={() => clearSingleFilter("intent")}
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

          {filters.volume !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Volume: {filters.volume}
              <button
                type="button"
                onClick={() => clearSingleFilter("volume")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.difficulty !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200 capitalize">
              KD: {filters.difficulty}
              <button
                type="button"
                onClick={() => clearSingleFilter("difficulty")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.position !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Position: {filters.position}
              <button
                type="button"
                onClick={() => clearSingleFilter("position")}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.opportunity !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 capitalize">
              Opp: {filters.opportunity}
              <button
                type="button"
                onClick={() => clearSingleFilter("opportunity")}
                className="hover:text-emerald-900"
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
