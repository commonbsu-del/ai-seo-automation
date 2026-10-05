import * as React from "react";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerProps {
  value?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  onSelectRange?: (range: string) => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value = "Last 30 days (Sep 4 – Oct 4, 2026)",
  className,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedRange, setSelectedRange] = React.useState(value);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const presets = [
    "Today",
    "Yesterday",
    "Last 7 days",
    "Last 30 days",
    "This Quarter",
    "Year to date",
  ];

  return (
    <div ref={containerRef} className={cn("relative inline-block text-left", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-9 items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors",
          "hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1",
          "dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
          disabled && "cursor-not-allowed opacity-60"
        )}
      >
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-3.5 w-3.5 text-slate-500" />
          <span>{selectedRange}</span>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute left-0 z-50 mt-1.5 w-56 rounded-md border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Date Range Preset
          </div>
          <div className="space-y-0.5">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setSelectedRange(`${preset} (Preset)`);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex w-full items-center rounded-sm px-2 py-1.5 text-xs text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900",
                  "dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
