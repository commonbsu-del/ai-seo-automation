'use client';

import React from 'react';
import { ProductDetailItem, ProductIssueItem } from '@/data/mock-products';
import { 
  TrendingUp, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Link2
} from 'lucide-react';

interface ProductOverviewTabProps {
  product: ProductDetailItem;
  onNavigateToTab: (tabId: string) => void;
  onCreateTask: (issue: ProductIssueItem) => void;
}

export function ProductOverviewTab({
  product,
  onNavigateToTab,
  onCreateTask,
}: ProductOverviewTabProps) {
  const breakdown = product.breakdown;
  const topIssues = product.issues.filter(i => i.status === 'open').slice(0, 3);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500';
    if (score >= 50) return 'text-amber-400 bg-amber-500';
    return 'text-rose-400 bg-rose-500';
  };

  const getSeverityBadge = (severity: ProductIssueItem['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'high':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'medium':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'low':
        return 'bg-[#1e2330] text-[#8e9aa8] border-[#2b3544]';
    }
  };

  const inboundLinksCount = product.internalLinks.filter(l => l.type === 'inbound').length;
  const outboundLinksCount = product.internalLinks.filter(l => l.type === 'outbound').length;
  const relatedLinksCount = product.internalLinks.filter(l => l.type === 'related').length;
  const missingAltCount = product.images.filter(img => img.status === 'missing').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* A. Search Visibility Card */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Search Visibility
              </h3>
              <span className="text-[11px] font-medium text-[#8e9aa8] bg-[#1a202c] px-2 py-0.5 rounded border border-[#232c3d]">
                Google Search Console
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="bg-[#161c27] p-3 rounded-lg border border-[#1f2838]">
                <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Current</div>
                <div className="text-2xl font-bold text-white tracking-tight">
                  {product.currentPosition !== null ? `#${product.currentPosition}` : '—'}
                </div>
                <div className="text-[10px] text-[#6c798b] mt-0.5">Google Rank</div>
              </div>

              <div className="bg-[#161c27] p-3 rounded-lg border border-[#1f2838]">
                <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Previous</div>
                <div className="text-2xl font-bold text-[#cbd5e1] tracking-tight">
                  {product.previousPosition !== null ? `#${product.previousPosition}` : '—'}
                </div>
                <div className="text-[10px] text-[#6c798b] mt-0.5">Prior check</div>
              </div>

              <div className="bg-[#161c27] p-3 rounded-lg border border-[#1f2838]">
                <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">All-Time Best</div>
                <div className="text-2xl font-bold text-amber-400 tracking-tight">
                  {product.bestPosition !== null ? `#${product.bestPosition}` : '—'}
                </div>
                <div className="text-[10px] text-[#6c798b] mt-0.5">Peak ranking</div>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#1e2532] text-xs">
              <div>
                <span className="text-[#8e9aa8] block mb-1">Target Keyword</span>
                <span className="font-semibold text-white bg-[#1a202c] px-2 py-1 rounded inline-block border border-[#232c3d]">
                  {product.mainKeyword || 'None assigned'}
                </span>
              </div>
              <div>
                <span className="text-[#8e9aa8] block mb-1">Ranking URL</span>
                <div className="flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-mono text-[11px] truncate">
                  <span className="truncate">{product.url}</span>
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('keywords')}
            className="mt-4 w-full py-2 px-3 bg-[#18202d] hover:bg-[#1e2838] border border-[#263246] rounded-lg text-xs font-medium text-[#c8d4e4] hover:text-white transition flex items-center justify-center gap-1.5"
          >
            <span>View All Ranking Keywords ({product.keywords.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* B. SEO Health Breakdown */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                SEO Health Breakdown
              </h3>
              <span className="text-[11px] font-semibold text-white bg-[#1e2532] px-2 py-0.5 rounded">
                Overall {product.seoHealth ?? '—'}/100
              </span>
            </div>

            <div className="space-y-3.5">
              {[
                { label: 'Product Metadata', score: breakdown.metadata, desc: 'Title, description, canonical' },
                { label: 'Content Depth', score: breakdown.content, desc: 'Body copy, H1, word count' },
                { label: 'Images & Media', score: breakdown.images, desc: 'ALT text coverage, filenames' },
                { label: 'Internal Links', score: breakdown.internalLinks, desc: 'Inbound, outbound, anchors' },
                { label: 'Technical SEO', score: breakdown.technical, desc: 'Indexability, JSON-LD Schema' },
              ].map((item) => {
                const colorClasses = getScoreColor(item.score);
                const [, bgClass] = colorClasses.split(' ');
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div>
                        <span className="font-medium text-white">{item.label}</span>
                        <span className="text-[10px] text-[#6c798b] ml-2 hidden sm:inline">{item.desc}</span>
                      </div>
                      <span className="font-bold text-white font-mono">{item.score}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#1b2230] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${bgClass}`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1e2532] flex items-center justify-between text-xs text-[#8e9aa8]">
            <span>Audit Algorithm v4.2</span>
            <span className="text-emerald-400 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Up to date
            </span>
          </div>
        </div>

        {/* C. Top Issues */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Top Issues Requiring Action
              </h3>
              <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {product.issues.filter(i => i.status === 'open').length} Open
              </span>
            </div>


            {topIssues.length > 0 ? (
              <div className="space-y-3">
                {topIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-3 bg-[#161c27] border border-[#1f2838] rounded-lg hover:border-[#2d3a50] transition"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${getSeverityBadge(issue.severity)}`}>
                        {issue.severity.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-[#6c798b] font-medium">{issue.category}</span>
                    </div>
                    <h4 className="text-xs font-semibold text-white mb-1 leading-snug">
                      {issue.title}
                    </h4>
                    <p className="text-[11px] text-[#8e9aa8] line-clamp-2 leading-relaxed mb-2">
                      {issue.recommendation}
                    </p>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#1f2838]/60">
                      <span className="text-[10px] text-[#6c798b]">Impact: {issue.impact}</span>
                      <button
                        onClick={() => onCreateTask(issue)}
                        className="text-[11px] text-sky-400 hover:text-sky-300 font-medium transition"
                      >
                        Create Task →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center bg-[#161c27] border border-[#1f2838] rounded-lg">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                <h4 className="text-xs font-semibold text-white mb-0.5">No Open Issues</h4>
                <p className="text-[11px] text-[#8e9aa8]">This product passed all SEO audit checks.</p>
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigateToTab('issues')}
            className="mt-4 w-full py-2 px-3 bg-[#18202d] hover:bg-[#1e2838] border border-[#263246] rounded-lg text-xs font-medium text-[#c8d4e4] hover:text-white transition flex items-center justify-center gap-1.5"
          >
            <span>View All Issues ({product.issues.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Internal Linking & Quick Insights Bar */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#18202d] border border-[#263246] flex items-center justify-center text-sky-400">
            <Link2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white">Internal Linking Architecture</h4>
            <p className="text-[11px] text-[#8e9aa8]">
              {inboundLinksCount} inbound links, {outboundLinksCount} outbound links, {relatedLinksCount} cross-sells.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateToTab('internal-links')}
            className="px-3 py-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white bg-[#1a202c] hover:bg-[#232c3d] border border-[#283548] rounded-lg transition"
          >
            Inspect Links
          </button>
          <button
            onClick={() => onNavigateToTab('images')}
            className="px-3 py-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white bg-[#1a202c] hover:bg-[#232c3d] border border-[#283548] rounded-lg transition"
          >
            Inspect Media ({missingAltCount} missing ALT)
          </button>
        </div>
      </div>
    </div>
  );
}

