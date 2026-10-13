"use client";

import * as React from "react";
import {
  X,
  Search,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Loader2,
  ArrowRight,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export interface KeywordResearchSheetProps {
  open: boolean;
  onClose: () => void;
  clientId?: string;
  clientName?: string;
  onResearchSuccess?: (seed: string, status: "completed" | "partial" | "failed" | "no-data") => void;
}

export function KeywordResearchSheet({
  open,
  onClose,
  clientId,
  clientName = "Wexley",
  onResearchSuccess,
}: KeywordResearchSheetProps) {
  const [seedKeyword, setSeedKeyword] = React.useState("sofa beds");
  const [depth, setDepth] = React.useState("Standard");
  const [resultCount, setResultCount] = React.useState("50");
  const [highVolumeOnly, setHighVolumeOnly] = React.useState(true);
  const [lowDifficultyOnly, setLowDifficultyOnly] = React.useState(false);
  const [intentFilter, setIntentFilter] = React.useState("any");

  const [status, setStatus] = React.useState<"form" | "analyzing" | "success" | "partial" | "no-data" | "error">("form");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleClose = React.useCallback(() => {
    if (isSubmitting) return; // Prevent closing mid-flight
    setStatus("form");
    setErrorMessage(null);
    onClose();
  }, [isSubmitting, onClose]);

  // Handle escape key
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open && !isSubmitting) {
        handleClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isSubmitting, handleClose]);

  if (!open) return null;

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedKeyword.trim() || isSubmitting) return;

    if (!clientId) {
      setStatus("error");
      setErrorMessage("No active client selected. Please select a client to research keywords.");
      return;
    }

    setIsSubmitting(true);
    setStatus("analyzing");
    setErrorMessage(null);

    try {
      const res = await fetch("/api/seo/keywords/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          seed_keyword: seedKeyword.trim(),
          related_limit: Number(resultCount) || 50,
          suggestions_limit: Number(resultCount) || 50,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.ok) {
        const backendStatus = json?.data?.status;
        if (backendStatus === "no-data") {
          setStatus("no-data");
          onResearchSuccess?.(seedKeyword.trim(), "no-data");
        } else {
          setStatus("error");
          setErrorMessage("Keyword research could not be completed right now. Existing keyword data is still available.");
          onResearchSuccess?.(seedKeyword.trim(), "failed");
        }
        return;
      }

      const responseStatus = json?.data?.status;
      if (responseStatus === "partial") {
        setStatus("partial");
        onResearchSuccess?.(seedKeyword.trim(), "partial");
      } else if (responseStatus === "no-data") {
        setStatus("no-data");
        onResearchSuccess?.(seedKeyword.trim(), "no-data");
      } else {
        setStatus("success");
        onResearchSuccess?.(seedKeyword.trim(), "completed");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Keyword research could not be completed right now. Existing keyword data is still available.");
      onResearchSuccess?.(seedKeyword.trim(), "failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewResults = () => {
    handleClose();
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
                disabled={isSubmitting}
                aria-label="Close research panel"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-40"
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
                      disabled={isSubmitting}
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
                      disabled={isSubmitting}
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
                      disabled={isSubmitting}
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
                    disabled={isSubmitting}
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
                      disabled={isSubmitting}
                    />

                    <Checkbox
                      checked={lowDifficultyOnly}
                      onChange={(e) => setLowDifficultyOnly(e.target.checked)}
                      label="Low Difficulty Focus (KD ≤ 30)"
                      className="text-xs"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || !seedKeyword.trim()}
                    leftIcon={<Sparkles className="h-4 w-4" />}
                  >
                    Start Keyword Research
                  </Button>
                </div>
              </form>
            )}

            {/* Analyzing Progress State */}
            {status === "analyzing" && (
              <div className="py-8 space-y-6 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Loader2 className="h-7 w-7 animate-spin" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Researching keywords for &ldquo;{seedKeyword}&rdquo;…
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                    Routing to Keyword Intelligence engine to identify search volume, competitive difficulty, and intent clusters.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
                  <p className="font-medium text-slate-700 dark:text-slate-300">
                    Active Client: {clientName}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Existing database records remain available while research executes.
                  </p>
                </div>
              </div>
            )}

            {/* Completed Success State */}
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
                    Successfully discovered and persisted keyword intelligence for &ldquo;{seedKeyword}&rdquo;.
                  </p>
                </div>

                <div className="pt-2">
                  <Button
                    onClick={handleViewResults}
                    className="w-full"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    View Updated Keywords
                  </Button>
                </div>
              </div>
            )}

            {/* Partial Success State */}
            {status === "partial" && (
              <div className="py-6 space-y-5 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                  <AlertTriangle className="h-6 w-6" />
                </div>

                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Partial Research Results Saved
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Research for &ldquo;{seedKeyword}&rdquo; completed with partial data. Stored results have been synchronized.
                  </p>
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

            {/* No-Data State */}
            {status === "no-data" && (
              <div className="py-6 space-y-5 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <SearchX className="h-6 w-6" />
                </div>

                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    No New Keyword Data Available
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    No new keyword opportunities were identified for &ldquo;{seedKeyword}&rdquo;. Existing stored keyword data remains unchanged.
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setStatus("form")}
                    className="flex-1"
                  >
                    Try Another Seed
                  </Button>
                  <Button
                    onClick={handleClose}
                    className="flex-1"
                  >
                    Done
                  </Button>
                </div>
              </div>
            )}

            {/* Failed Error State */}
            {status === "error" && (
              <div className="py-6 space-y-5 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400">
                  <AlertCircle className="h-6 w-6" />
                </div>

                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Keyword Research Unavailable
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    {errorMessage || "Keyword research could not be completed right now. Existing keyword data is still available."}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setStatus("form")}
                    className="flex-1"
                    leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  >
                    Try Again
                  </Button>
                  <Button
                    onClick={handleClose}
                    className="flex-1"
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/70 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/60 flex items-center justify-between text-xs text-slate-500">
            <span>Powered by BrandSure Data Intelligence</span>
            <Button size="sm" variant="ghost" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
