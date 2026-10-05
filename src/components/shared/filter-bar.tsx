import * as React from "react";
import { Filter, RotateCcw } from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchClear?: () => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
  activeFilterCount?: number;
  onResetFilters?: () => void;
  showDateRange?: boolean;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchValue = "",
  onSearchChange,
  onSearchClear,
  searchPlaceholder = "Search keywords, pages...",
  children,
  activeFilterCount = 0,
  onResetFilters,
  showDateRange = true,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900",
        className
      )}
    >
      <div className="flex flex-1 flex-wrap items-center gap-2 min-w-[240px]">
        <SearchInput
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          onClear={onSearchClear}
          placeholder={searchPlaceholder}
          shortcut="/"
        />
        {children}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showDateRange && <DatePicker />}

        {activeFilterCount > 0 && (
          <Badge variant="default" className="gap-1">
            <Filter className="h-3 w-3" />
            <span>{activeFilterCount} active</span>
          </Badge>
        )}

        {onResetFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            leftIcon={<RotateCcw className="h-3 w-3 text-slate-400" />}
            className="text-xs text-slate-500 hover:text-slate-800"
          >
            Reset
          </Button>
        )}
      </div>
    </div>
  );
};
