'use client';

import React from 'react';
import { ProductRecord } from '@/data/mock-products';
import { ShieldCheck, Search, Award, BarChart3, AlertCircle, Clock } from 'lucide-react';

interface ProductSummaryProps {
  product: ProductRecord;
}

export function ProductSummary({ product }: ProductSummaryProps) {
  const getHealthBadgeStyle = (score: number | null) => {
    if (score === null) return 'bg-[#1e2330] text-[#8e9aa8] border-[#2b3544]';
    if (score >= 80) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (score >= 50) return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {/* 1. SEO Health */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1.5">
          <span>SEO Health</span>
          <ShieldCheck className="w-3.5 h-3.5 text-[#6c798b]" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-white tracking-tight">
              {product.seoHealth !== null ? product.seoHealth : '—'}
            </span>
            {product.seoHealth !== null && (
              <span className="text-xs text-[#6c798b]">/ 100</span>
            )}
          </div>
          <div className="mt-1">
            <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${getHealthBadgeStyle(product.seoHealth)}`}>
              {product.healthTier}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Keyword */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1.5">
          <span>Main Keyword</span>
          <Search className="w-3.5 h-3.5 text-[#6c798b]" />
        </div>
        <div>
          <div className="text-sm font-semibold text-white truncate max-w-[150px]" title={product.mainKeyword || 'None assigned'}>
            {product.mainKeyword || '—'}
          </div>
          <div className="text-[11px] text-[#6c798b] mt-0.5">Primary Target</div>
        </div>
      </div>

      {/* 3. Current Position */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1.5">
          <span>Current Position</span>
          <Award className="w-3.5 h-3.5 text-[#6c798b]" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xl font-bold tracking-tight ${
              product.currentPosition !== null && product.currentPosition <= 3 ? 'text-amber-400' :
              product.currentPosition !== null && product.currentPosition <= 10 ? 'text-emerald-400' :
              product.currentPosition !== null ? 'text-white' : 'text-[#6c798b]'
            }`}>
              {product.currentPosition !== null ? `#${product.currentPosition}` : 'Not Ranking'}
            </span>
          </div>
          <div className="text-[11px] text-[#6c798b] mt-0.5">
            {product.previousPosition ? `Prev #${product.previousPosition}` : 'Google Top 100'}
          </div>
        </div>
      </div>

      {/* 4. Search Volume */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1.5">
          <span>Search Volume</span>
          <BarChart3 className="w-3.5 h-3.5 text-[#6c798b]" />
        </div>
        <div>
          <div className="text-xl font-bold text-white tracking-tight">
            {product.searchVolume !== null ? product.searchVolume.toLocaleString() : '—'}
          </div>
          <div className="text-[11px] text-[#6c798b] mt-0.5">Monthly searches</div>
        </div>
      </div>

      {/* 5. Open Issues */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1.5">
          <span>Open Issues</span>
          <AlertCircle className="w-3.5 h-3.5 text-[#6c798b]" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xl font-bold tracking-tight ${
              product.issueCount === 0 ? 'text-emerald-400' :
              product.criticalIssueCount > 0 ? 'text-rose-400' :
              product.highIssueCount > 0 ? 'text-amber-400' : 'text-sky-400'
            }`}>
              {product.issueCount}
            </span>
            <span className="text-xs text-[#6c798b]">detected</span>
          </div>
          <div className="text-[11px] text-[#6c798b] mt-0.5">
            {product.criticalIssueCount > 0 ? `${product.criticalIssueCount} Critical` :
             product.highIssueCount > 0 ? `${product.highIssueCount} High Priority` :
             product.issueCount === 0 ? 'Passed all checks' : `${product.issueCount} Minor`}
          </div>

        </div>
      </div>

      {/* 6. Last Audit */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1.5">
          <span>Last Audit</span>
          <Clock className="w-3.5 h-3.5 text-[#6c798b]" />
        </div>
        <div>
          <div className="text-sm font-semibold text-white truncate">
            {product.lastAuditedAt}
          </div>
          <div className="text-[11px] text-[#6c798b] mt-0.5">Automated check</div>
        </div>
      </div>
    </div>
  );
}
