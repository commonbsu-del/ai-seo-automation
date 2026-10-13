'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  ExternalLink,
  Sparkles,
  Layers,
  Copy,
  Check,
  Globe,
  TrendingDown,
  TrendingUp,
  Minus,
  AlertTriangle,
  Flame,
  Award,
  MoreHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { RankingItem } from '@/data/mock-rankings';
import { RankingHistoryChart } from './ranking-history-chart';
import { RecentMovement } from './recent-movement';

export interface RankingDetailDrawerProps {
  ranking: RankingItem | null;
  open: boolean;
  onClose: () => void;
  onFilterCluster?: (clusterName: string) => void;
}

export function RankingDetailDrawer({
  ranking,
  open,
  onClose,
  onFilterCluster,
}: RankingDetailDrawerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  // Close on Escape
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !ranking) return null;

  const handleAskManager = (kw: string) => {
    let prompt = `Analyze ranking movement for '${kw}'.`;
    if (ranking.change !== null && ranking.change !== 0) {
      if (ranking.change > 0) {
        prompt = `Why did '${kw}' improve from #${ranking.previousPosition} to #${ranking.currentPosition}?`;
      } else {
        prompt = `Why did '${kw}' drop from #${ranking.previousPosition} to #${ranking.currentPosition}?`;
      }
    } else if (ranking.movementType === 'new') {
      prompt = `Why is '${kw}' newly ranking at #${ranking.currentPosition}? What drove this entry?`;
    } else if (ranking.movementType === 'dropped_out') {
      prompt = `Why did '${kw}' drop out of the tracked search results?`;
    }
    router.push(`/manager?q=${encodeURIComponent(prompt)}`);
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(true);
    showToast({
      title: 'URL Copied',
      description: `Copied ${url} to clipboard.`,
      type: 'info',
    });
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const getTargetStatusBadge = (status: RankingItem['targetStatus']) => {
    switch (status) {
      case 'mapped':
        return <Badge variant="success" className="text-[10px]">Mapped</Badge>;
      case 'unmapped':
        return <Badge variant="warning" className="text-[10px]">Unmapped</Badge>;
      case 'conflict':
        return <Badge variant="danger" className="text-[10px]">Potential Conflict</Badge>;
      case 'multiple':
        return <Badge variant="info" className="text-[10px]">Multiple URLs</Badge>;
      default:
        return <Badge variant="neutral" className="text-[10px]">Unknown</Badge>;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ranking Details: ${ranking.keyword}`}
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-6 sm:pl-10">
        <div className="w-screen max-w-xl md:max-w-2xl bg-slate-950 shadow-2xl border-l border-slate-800 flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-250">
          
          {/* Header */}
          <div className="shrink-0 border-b border-slate-800 bg-slate-900/60 px-6 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge variant="neutral" className="capitalize text-[11px] font-mono">
                    {ranking.intent}
                  </Badge>

                  {/* Alert state tags */}
                  {ranking.alert === 'entered_top_3' && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-400 border border-amber-500/20">
                      <Award className="h-3 w-3" /> Top 3 Entered
                    </span>
                  )}
                  {ranking.alert === 'entered_top_10' && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                      <Flame className="h-3 w-3" /> Top 10 Entered
                    </span>
                  )}
                  {ranking.alert === 'left_top_10' && (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-400 border border-rose-500/20">
                      <TrendingDown className="h-3 w-3" /> Left Top 10
                    </span>
                  )}
                  {ranking.alert === 'large_drop' && (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-400 border border-rose-500/20">
                      <AlertTriangle className="h-3 w-3" /> Large Drop
                    </span>
                  )}

                  <span className="text-xs text-slate-500">•</span>
                  <button
                    type="button"
                    onClick={() => {
                      onFilterCluster?.(ranking.cluster);
                      onClose();
                    }}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-400 font-medium transition-colors"
                  >
                    <Layers className="h-3 w-3" />
                    <span>{ranking.cluster}</span>
                  </button>
                </div>

                <h3 className="text-lg font-bold text-slate-100 truncate">
                  {ranking.keyword}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                  <span>Last checked: {ranking.lastCheckedAt}</span>
                  {ranking.source && (
                    <>
                      <span className="text-slate-600">•</span>
                      <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
                        {ranking.source === 'seo11_live' ? 'Live Rank Check' : 'GSC History'}
                      </span>
                    </>
                  )}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAskManager(ranking.keyword)}
                  className="gap-1.5 text-xs text-blue-400 border-blue-500/30 hover:bg-blue-500/10"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  <span className="hidden sm:inline">Ask Manager Why</span>
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-200">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="right" className="w-48 bg-slate-900 border-slate-800">
                    <DropdownMenuItem
                      onClick={() => handleAskManager(ranking.keyword)}
                      className="text-xs cursor-pointer text-blue-400 focus:text-blue-300"
                    >
                      <Sparkles className="h-3.5 w-3.5 mr-2" /> Ask SEO Manager Why
                    </DropdownMenuItem>
                    {ranking.rankingUrl && (
                      <DropdownMenuItem
                        onClick={() => {
                          if (ranking.rankingUrl) window.open(ranking.rankingUrl, '_blank');
                        }}
                        className="text-xs cursor-pointer focus:text-slate-200"
                      >
                        <ExternalLink className="h-3.5 w-3.5 mr-2" /> Open Ranking URL
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => {
                        showToast({
                          title: 'Task Created',
                          description: `Task queued to audit '${ranking.keyword}'.`,
                          type: 'success',
                        });
                      }}
                      className="text-xs cursor-pointer focus:text-slate-200"
                    >
                      Create Task
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-8 w-8 text-slate-400 hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            
            {/* Metric Grid (Compact 4-tiles) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <span className="text-[11px] font-medium text-slate-400">Current Rank</span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-mono text-xl font-bold text-slate-100">
                    {ranking.currentPosition !== null ? `#${ranking.currentPosition}` : (
                      ranking.movementType === 'dropped_out' ? 'Dropped' : 'Not Ranking'
                    )}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <span className="text-[11px] font-medium text-slate-400">Previous Rank</span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-mono text-xl font-bold text-slate-300">
                    {ranking.previousPosition !== null ? `#${ranking.previousPosition}` : '—'}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <span className="text-[11px] font-medium text-slate-400">Position Change</span>
                <div className="mt-1 flex items-center gap-1.5">
                  {ranking.movementType === 'new' ? (
                    <span className="text-xs font-semibold text-blue-400">New Entry</span>
                  ) : ranking.movementType === 'dropped_out' ? (
                    <span className="text-xs font-semibold text-amber-400">Dropped Out</span>
                  ) : ranking.change === null || ranking.change === 0 ? (
                    <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                      <Minus className="h-3 w-3" /> No Change
                    </span>
                  ) : ranking.change > 0 ? (
                    <span className="font-mono text-base font-bold text-emerald-400 flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1" /> +{ranking.change}
                    </span>
                  ) : (
                    <span className="font-mono text-base font-bold text-rose-400 flex items-center">
                      <TrendingDown className="h-4 w-4 mr-1" /> {ranking.change}
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <span className="text-[11px] font-medium text-slate-400" title="Best recorded position">
                  Best Historical
                </span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-mono text-xl font-bold text-emerald-400">
                    {ranking.bestPosition !== null ? `#${ranking.bestPosition}` : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Movement Insight Block */}
            <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                    <Sparkles className="h-3 w-3" />
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200">Ranking Movement Insight</h4>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">SERP Observation</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {ranking.movementType === 'new' && (
                  <>This keyword was newly detected in SERP results at <strong className="text-blue-400 font-mono">#{ranking.currentPosition}</strong>. Prior checks showed no indexed presence in the top 100.</>
                )}
                {ranking.movementType === 'dropped_out' && (
                  <>This keyword dropped out of the tracked top 100 search results. Previously observed at position <strong className="text-amber-400 font-mono">#{ranking.previousPosition ?? '—'}</strong>.</>
                )}
                {ranking.movementType === 'improved' && (
                  <>This keyword improved by <strong className="text-emerald-400 font-mono">+{ranking.change} positions</strong> since the previous check. Current: #{ranking.currentPosition}, Previous: #{ranking.previousPosition}, Best: #{ranking.bestPosition}.</>
                )}
                {ranking.movementType === 'declined' && (
                  <>This keyword declined by <strong className="text-rose-400 font-mono">{Math.abs(ranking.change || 0)} positions</strong> since the previous check. Current: #{ranking.currentPosition}, Previous: #{ranking.previousPosition}, Best: #{ranking.bestPosition}.</>
                )}
                {ranking.movementType === 'no_change' && (
                  <>Keyword rank remains steady at <strong className="text-slate-200 font-mono">#{ranking.currentPosition}</strong>. Position has not fluctuated since the previous scan.</>
                )}
              </p>

              <div className="pt-1.5 flex items-center justify-between border-t border-slate-800/60 text-[11px] text-slate-500">
                <span>The Rankings page reports <em>what</em> happened.</span>
                <button
                  type="button"
                  onClick={() => handleAskManager(ranking.keyword)}
                  className="text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1 transition-colors"
                >
                  Ask SEO Manager why &rarr;
                </button>
              </div>
            </div>

            {/* Ranking URL Section */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ranking URL & Page Mapping
                </span>
                {getTargetStatusBadge(ranking.targetStatus)}
              </div>

              {ranking.rankingUrl ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Globe className="h-4 w-4 shrink-0 text-slate-500" />
                      <span className="font-mono text-xs text-slate-200 truncate select-all">
                        {ranking.rankingUrl}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(ranking.rankingUrl!)}
                        title="Copy URL"
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
                      >
                        {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>

                      <a
                        href={
                          ranking.rankingUrl.startsWith("http://") ||
                          ranking.rankingUrl.startsWith("https://")
                            ? ranking.rankingUrl
                            : ranking.rankingUrl.startsWith("/")
                            ? `https://wexley.in${ranking.rankingUrl}`
                            : `https://${ranking.rankingUrl}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                      >
                        <span>Open Page</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-1">
                    <div>
                      <span className="text-[11px] text-slate-500">Target Page:</span>
                      <p className="font-mono text-slate-300 truncate">{ranking.targetUrl || ranking.rankingUrl}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500">Device / SERP Locale:</span>
                      <p className="text-slate-300">Desktop &bull; Google IN (Bangalore)</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-slate-800 bg-slate-950/40 p-3 text-center">
                  <p className="text-xs text-slate-500">No active ranking URL found for this keyword in recent scan.</p>
                </div>
              )}
            </div>

            {/* Ranking History Chart */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
              {ranking.historySource && (
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">History Source:</span>
                  <span className="text-slate-400 font-mono text-[10px]">
                    {ranking.historySource === 'seo11_live' ? 'Live Rank Check (SEO-11)' : 'GSC History'}
                  </span>
                </div>
              )}
              <RankingHistoryChart
                history={ranking.rankingHistory}
                currentRank={ranking.currentPosition}
                bestRank={ranking.bestPosition}
              />
            </div>

            {/* Recent Movement Timeline */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
              <RecentMovement movements={ranking.recentMovement} />
            </div>

            {/* Compact SERP Snapshot (Section 11) */}
            {ranking.serpSnapshot && (
              <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    SERP Snapshot (Current Scan)
                  </h4>
                  <span className="text-[11px] text-slate-500 font-mono">Google Top 20</span>
                </div>

                <div className="space-y-1.5">
                  {/* Results Above */}
                  {ranking.serpSnapshot.above.map((item) => (
                    <div
                      key={item.rank}
                      className="flex items-center justify-between rounded-md border border-slate-800/40 bg-slate-950/40 px-3 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-slate-500 min-w-[28px]">
                          #{item.rank}
                        </span>
                        <span className="text-slate-300 font-medium truncate max-w-[180px] sm:max-w-[240px]">
                          {item.title}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">{item.domain}</span>
                    </div>
                  ))}

                  {/* Your Result */}
                  <div className="flex items-center justify-between rounded-md border border-emerald-500/40 bg-emerald-950/20 px-3 py-2 text-xs shadow-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-400 min-w-[28px]">
                        #{ranking.serpSnapshot.current.rank}
                      </span>
                      <span className="text-emerald-200 font-semibold truncate max-w-[180px] sm:max-w-[240px]">
                        {ranking.serpSnapshot.current.title}
                      </span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-300">
                        You
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-400 font-medium">
                      {ranking.serpSnapshot.current.domain}
                    </span>
                  </div>

                  {/* Results Below */}
                  {ranking.serpSnapshot.below.map((item) => (
                    <div
                      key={item.rank}
                      className="flex items-center justify-between rounded-md border border-slate-800/40 bg-slate-950/40 px-3 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-slate-500 min-w-[28px]">
                          #{item.rank}
                        </span>
                        <span className="text-slate-300 font-medium truncate max-w-[180px] sm:max-w-[240px]">
                          {item.title}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">{item.domain}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="shrink-0 border-t border-slate-800 bg-slate-900/60 px-6 py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500 font-mono">
              ID: {ranking.id}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => handleAskManager(ranking.keyword)}
                className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask Manager Why
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
