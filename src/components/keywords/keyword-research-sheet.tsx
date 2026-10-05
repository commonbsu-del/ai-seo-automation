"use client";

import * as React from "react";
import {
  X,
  Search,
  Sparkles,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export interface KeywordResearchSheetProps {
  open: boolean;
  onClose: () => void;
  clientName?: string;
  onResearchSuccess?: (seed: string, count: number) => void;
}

type ResearchStep = "idle" | "collecting" | "analyzing" | "grouping" | "identifying" | "done" | "error";

export function KeywordResearchSheet({
  open,
  onClose,
  clientName = "Wexley",
  onResearchSuccess,
}: KeywordResearchSheetProps) {
  const [seedKeyword, setSeedKeyword] = React.useState("sofa beds");
  const [depth, setDepth] = React.useState("Standard");
  const [resultCount, setResultCount] = React.useState("50");
  const [highVolumeOnly, setHighVolumeOnly] = React.useState(true);
  const [lowDifficultyOnly, setLowDifficultyOnly] = React.useState(false);
  const [intentFilter, setIntentFilter] = React.useState("any");

  const [status, setStatus] = React.useState<"form" | "analyzing" | "success" | "error">("form");
  const [currentStep, setCurrentStep] = React.useState<ResearchStep>("idle");

  const handleClose = React.useCallback(() => {
    setStatus("form");
    setCurrentStep("idle");
    onClose();
  }, [onClose]);

  // Handle escape key
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        handleClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handleClose]);

  if (!open) return null;

  const handleStartResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedKeyword.trim()) return;

    setStatus("analyzing");
    setCurrentStep("collecting");

    // Realistic step progression through the mock intelligence engine
    setTimeout(() => {
      setCurrentStep("analyzing");
    }, 700);

    setTimeout(() => {
      setCurrentStep("grouping");
    }, 1400);

    setTimeout(() => {
      setCurrentStep("identifying");
    }, 2100);

    setTimeout(() => {
      setCurrentStep("done");
      setStatus("success");
    }, 2800);
  };

  const handleViewResults = () => {
    onResearchSuccess?.(seedKeyword, 112);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Research Keywords"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={handleClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-6 sm:pl-10">
        <div className="w-screen max-w-md md:max-w-lg bg-white shadow-2xl dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-250">
          {/* Header */}
          <div className="shrink-0 border-b border-slate-200 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white shadow-xs">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Research Keywords
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Discover new keyword clusters for {clientName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close research panel"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {/* Initial Form State */}
            {status === "form" && (
              <form onSubmit={handleStartResearch} className="space-y-5">
                <div>
                  <label
                    htmlFor="seed-keyword"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Seed Keyword or Topic
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      id="seed-keyword"
                      value={seedKeyword}
                      onChange={(e) => setSeedKeyword(e.target.value)}
                      placeholder="e.g. sofa beds, sectional couches, solid wood dining..."
                      className="pl-9 text-xs"
                      required
                      autoFocus
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Enter a core product or category root to discover semantic expansions.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="research-depth"
                      className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      Research Depth
                    </label>
                    <Select
                      id="research-depth"
                      value={depth}
                      onChange={(e) => setDepth(e.target.value)}
                      className="text-xs"
                    >
                      <option value="Standard">Standard (Balanced)</option>
                      <option value="Deep">Deep (SERP + Gaps)</option>
                      <option value="Quick">Quick Scan</option>
                    </Select>
                  </div>

                  <div>
                    <label
                      htmlFor="result-count"
                      className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      Results Count
                    </label>
                    <Select
                      id="result-count"
                      value={resultCount}
                      onChange={(e) => setResultCount(e.target.value)}
                      className="text-xs"
                    >
                      <option value="25">25 Keywords</option>
                      <option value="50">50 Keywords</option>
                      <option value="100">100 Keywords</option>
                      <option value="250">250 Keywords</option>
                    </Select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="intent-filter"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Intent Target
                  </label>
                  <Select
                    id="intent-filter"
                    value={intentFilter}
                    onChange={(e) => setIntentFilter(e.target.value)}
                    className="text-xs"
                  >
                    <option value="any">Any Intent (All)</option>
                    <option value="transactional">Transactional (Purchase intent)</option>
                    <option value="commercial">Commercial (Comparison / Brands)</option>
                    <option value="informational">Informational (Guides / Sizes)</option>
                    <option value="navigational">Navigational (Brand / Store)</option>
                  </Select>
                </div>

                {/* Filter Checkboxes */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2.5 dark:border-slate-800 dark:bg-slate-900/40">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Opportunity Filters
                  </span>

                  <div className="space-y-2">
                    <Checkbox
                      checked={highVolumeOnly}
                      onChange={(e) => setHighVolumeOnly(e.target.checked)}
                      label="High Volume Priority (>1,000 monthly searches)"
                      className="text-xs"
                    />

                    <Checkbox
                      checked={lowDifficultyOnly}
                      onChange={(e) => setLowDifficultyOnly(e.target.checked)}
                      label="Low Difficulty Focus (KD ≤ 30)"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full"
                    leftIcon={<Sparkles className="h-4 w-4" />}
                  >
                    Start Keyword Research
                  </Button>
                </div>
              </form>
            )}

            {/* Analyzing Progress State */}
            {status === "analyzing" && (
              <div className="py-6 space-y-6">
                <div className="text-center space-y-2">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 animate-spin">
                    <Loader2 className="h-6 w-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Researching &ldquo;{seedKeyword}&rdquo;...
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Querying multi-datacenter SERP index for {clientName}
                  </p>
                </div>

                {/* Progress Step Labels */}
                <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                  <div className="flex items-center gap-3 text-xs">
                    {currentStep !== "collecting" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Loader2 className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                    )}
                    <span className={currentStep === "collecting" ? "font-semibold text-blue-600 dark:text-blue-400" : "text-slate-700 dark:text-slate-300"}>
                      Collecting related keywords & search variations
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    {["grouping", "identifying", "done"].includes(currentStep) ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : currentStep === "analyzing" ? (
                      <Loader2 className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                    )}
                    <span className={currentStep === "analyzing" ? "font-semibold text-blue-600 dark:text-blue-400" : "text-slate-700 dark:text-slate-300"}>
                      Analyzing search demand & difficulty metrics
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    {["identifying", "done"].includes(currentStep) ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : currentStep === "grouping" ? (
                      <Loader2 className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                    )}
                    <span className={currentStep === "grouping" ? "font-semibold text-blue-600 dark:text-blue-400" : "text-slate-700 dark:text-slate-300"}>
                      Grouping semantic intent clusters
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    {currentStep === "done" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : currentStep === "identifying" ? (
                      <Loader2 className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                    )}
                    <span className={currentStep === "identifying" ? "font-semibold text-blue-600 dark:text-blue-400" : "text-slate-700 dark:text-slate-300"}>
                      Identifying high-leverage opportunities
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Success State */}
            {status === "success" && (
              <div className="py-6 space-y-5 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>

                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Keyword Research Complete
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Discovered expansive keyword opportunities for &ldquo;{seedKeyword}&rdquo;
                  </p>
                </div>

                {/* Metrics Breakdown Tiles */}
                <div className="grid grid-cols-3 gap-2.5 text-left">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <span className="text-[10px] text-slate-500 block">Keywords</span>
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      112
                    </span>
                    <span className="text-[10px] text-emerald-600 block">+18 new</span>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <span className="text-[10px] text-slate-500 block">Clusters</span>
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      8
                    </span>
                    <span className="text-[10px] text-slate-400 block">Intent groups</span>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <span className="text-[10px] text-slate-500 block">High Priority</span>
                    <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                      14
                    </span>
                    <span className="text-[10px] text-slate-400 block">Action ready</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    onClick={handleViewResults}
                    className="w-full"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    View Results
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/70 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/60 flex items-center justify-between text-xs text-slate-500">
            <span>Powered by BrandSure Data Intelligence</span>
            <Button size="sm" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
