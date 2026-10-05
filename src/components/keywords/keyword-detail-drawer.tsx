"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  X,
  ExternalLink,
  Bot,
  Copy,
  Check,
  Layers,
  Link as LinkIcon,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import {
  type KeywordItem,
  formatVolume,
  formatCpc,
  getDifficultyDescriptor,
  getPositionDelta,
} from "@/data/mock-keywords";
import { KeywordRankingChart } from "./keyword-ranking-chart";
import { KeywordOpportunity } from "./keyword-opportunity";
import { RelatedKeywords } from "./related-keywords";

export interface KeywordDetailDrawerProps {
  keyword: KeywordItem | null;
  open: boolean;
  onClose: () => void;
  onSelectKeyword?: (keywordName: string) => void;
  onFilterCluster?: (clusterName: string) => void;
}

export function KeywordDetailDrawer({
  keyword,
  open,
  onClose,
  onSelectKeyword,
  onFilterCluster,
}: KeywordDetailDrawerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  // Close on escape
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || !keyword) return null;

  const diffInfo = getDifficultyDescriptor(keyword.difficulty);
  const posDelta = getPositionDelta(keyword.currentPosition, keyword.previousPosition);

  const handleAskManager = (kw: string) => {
    // Navigate safely to /manager with prompt query parameter
    const prompt = encodeURIComponent(`Analyze the keyword '${kw}'`);
    router.push(`/manager?q=${prompt}`);
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(true);
    showToast({
      title: "URL Copied",
      description: `Copied ${url} to clipboard.`,
      type: "info",
    });
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const getTargetStatusBadge = (status: KeywordItem["targetStatus"]) => {
    switch (status) {
      case "mapped":
        return <Badge variant="success" className="text-[10px]">Mapped</Badge>;
      case "unmapped":
        return <Badge variant="warning" className="text-[10px]">Unmapped</Badge>;
      case "conflict":
        return <Badge variant="danger" className="text-[10px]">Potential Conflict</Badge>;
      case "multiple":
        return <Badge variant="info" className="text-[10px]">Multiple URLs</Badge>;
      default:
        return <Badge variant="neutral" className="text-[10px]">Unknown</Badge>;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Keyword Details: ${keyword.keyword}`}
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-6 sm:pl-10">
        <div className="w-screen max-w-xl md:max-w-2xl bg-white shadow-2xl dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-250">
          {/* Header */}
          <div className="shrink-0 border-b border-slate-200 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant="neutral" className="capitalize text-[11px] font-mono">
                    {keyword.intent}
                  </Badge>
                  {keyword.opportunity === "high" && (
                    <Badge variant="success" className="text-[11px] font-semibold">
                      High Opportunity
                    </Badge>
                  )}
                  {keyword.opportunity === "medium" && (
                    <Badge variant="warning" className="text-[11px] font-semibold">
                      Medium Opportunity
                    </Badge>
                  )}
                  {keyword.opportunity === "low" && (
                    <Badge variant="neutral" className="text-[11px]">
                      Low Priority
                    </Badge>
                  )}
                  <span className="text-xs text-slate-400">•</span>
                  <button
                    type="button"
                    onClick={() => onFilterCluster?.(keyword.cluster)}
                    className="flex items-center gap-1 text-xs text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 font-medium transition-colors"
                  >
                    <Layers className="h-3 w-3" />
                    <span>{keyword.cluster}</span>
                  </button>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  {keyword.keyword}
                </h3>
              </div>

              {/* Header Right Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAskManager(keyword.keyword)}
                  leftIcon={<Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
                >
                  Ask SEO Manager
                </Button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* Overview Metrics 4-cell Grid */}
            <div>
              <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Overview Metrics
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {/* Search Volume */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Search Volume</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {formatVolume(keyword.searchVolume)}
                    </span>
                    {keyword.searchVolume && (
                      <span className="text-[10px] text-slate-400">/mo</span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {keyword.searchVolume ? `${keyword.searchVolume.toLocaleString()} exact` : "Unavailable"}
                  </span>
                </div>

                {/* Difficulty */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">SEO Difficulty</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {keyword.difficulty !== null ? keyword.difficulty : "—"}
                    </span>
                    {keyword.difficulty !== null && (
                      <span className="text-[10px] text-slate-400">/100</span>
                    )}
                  </div>
                  <span className={cn("text-[10px] font-medium", diffInfo.colorClass ? "px-1.5 py-0.2 rounded inline-block" : "")}>
                    {diffInfo.label}
                  </span>
                </div>

                {/* CPC */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Estimated CPC</span>
                  <div className="mt-1">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {formatCpc(keyword.cpc)}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">Paid ad auction</span>
                </div>

                {/* Position */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Current Position</span>
                  <div className="mt-1">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {keyword.currentPosition ? `#${keyword.currentPosition}` : "Not Ranking"}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-medium",
                      posDelta.type === "up" && "text-emerald-600 dark:text-emerald-400",
                      posDelta.type === "down" && "text-rose-600 dark:text-rose-400",
                      posDelta.type === "new" && "text-blue-600 dark:text-blue-400",
                      (posDelta.type === "same" || posDelta.type === "none") && "text-slate-400"
                    )}
                  >
                    {posDelta.label} vs prev
                  </span>
                </div>
              </div>
            </div>

            {/* Current Ranking & SERP Info */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Current Ranking Performance
                </h4>
                <span className="text-[11px] text-slate-400">
                  Last analyzed: {keyword.lastAnalyzedAt}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500">Position</span>
                  <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                    {keyword.currentPosition ? `#${keyword.currentPosition}` : "Not Ranking"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Previous</span>
                  <p className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">
                    {keyword.previousPosition ? `#${keyword.previousPosition}` : "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Position Change</span>
                  <p
                    className={cn(
                      "font-mono font-semibold mt-0.5",
                      posDelta.type === "up" && "text-emerald-600 dark:text-emerald-400",
                      posDelta.type === "down" && "text-rose-600 dark:text-rose-400",
                      posDelta.type === "new" && "text-blue-600 dark:text-blue-400",
                      (posDelta.type === "same" || posDelta.type === "none") && "text-slate-400"
                    )}
                  >
                    {posDelta.label}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Best Historical</span>
                  <p className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    {keyword.bestPosition ? `#${keyword.bestPosition}` : "—"}
                  </p>
                </div>
              </div>

              {/* Ranking URL row */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1 flex items-center gap-2">
                  <span className="text-[11px] text-slate-500 shrink-0">Ranking URL:</span>
                  {keyword.rankingUrl ? (
                    <span className="font-mono text-blue-600 dark:text-blue-400 truncate">
                      {keyword.rankingUrl}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">No ranking URL detected</span>
                  )}
                </div>

                {keyword.rankingUrl && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(keyword.rankingUrl!)}
                      aria-label="Copy ranking URL"
                      className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <a
                      href={`https://wexley.in${keyword.rankingUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      <span>Open Page</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* SEO Target Mapping */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4 text-slate-500" />
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    SEO Target Mapping
                  </h4>
                </div>
                {getTargetStatusBadge(keyword.targetStatus)}
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500">Current Ranking URL</span>
                  <p className="font-mono text-slate-800 dark:text-slate-200 truncate mt-0.5">
                    {keyword.rankingUrl || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Target Page</span>
                  <p className="font-mono text-slate-800 dark:text-slate-200 truncate mt-0.5">
                    {keyword.targetUrl || "—"}
                  </p>
                </div>
              </div>

              {keyword.targetStatus === "conflict" && (
                <div className="mt-2.5 flex items-center gap-2 rounded bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Keyword cannibalization: Current ranking URL differs from preferred target collection.</span>
                </div>
              )}
            </div>

            {/* Ranking History Chart */}
            <KeywordRankingChart
              history={keyword.rankingHistory}
              currentPosition={keyword.currentPosition}
              bestPosition={keyword.bestPosition}
            />

            {/* Opportunity & Recommended Action */}
            <KeywordOpportunity
              keyword={keyword}
              onAskManager={handleAskManager}
              onViewCluster={onFilterCluster}
            />

            {/* Related Keywords in Cluster */}
            <RelatedKeywords
              cluster={keyword.cluster}
              relatedKeywords={keyword.relatedKeywords}
              onSelectKeyword={onSelectKeyword}
              onViewCluster={onFilterCluster}
            />
          </div>

          {/* Drawer Footer */}
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/70 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/60 flex items-center justify-between text-xs text-slate-500">
            <span>ID: <code className="font-mono text-slate-700 dark:text-slate-300">{keyword.id}</code></span>
            <Button size="sm" variant="ghost" onClick={onClose}>
              Close Drawer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
