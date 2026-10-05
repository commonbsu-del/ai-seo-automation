'use client';

import React from 'react';
import Link from 'next/link';
import { ProductDetailItem, ProductRankingKeyword } from '@/data/mock-products';
import { 
  ExternalLink, 
  ArrowUpRight, 
  ArrowDownRight, 
  Minus
} from 'lucide-react';

interface ProductKeywordsTabProps {
  product: ProductDetailItem;
}

export function ProductKeywordsTab({ product }: ProductKeywordsTabProps) {
  const primaryKw = product.keywords.find(k => k.keyword === product.mainKeyword) || product.keywords[0];
  const relatedKws = product.keywords.filter(k => k.keyword !== primaryKw?.keyword);

  const getIntentBadge = (intent: ProductRankingKeyword['intent']) => {
    switch (intent) {
      case 'commercial':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'transactional':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'informational':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'navigational':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary Keyword Hero Card */}
      {primaryKw && (
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-[#1e2532]">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-wider">
                  Primary Target Keyword
                </span>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${getIntentBadge(primaryKw.intent)}`}>
                  {primaryKw.intent} Intent
                </span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                {primaryKw.keyword}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/keywords?search=${encodeURIComponent(primaryKw.keyword)}`}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition flex items-center gap-1.5 shadow-sm"
              >
                <span>View in Keywords</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 bg-[#161c27] border border-[#1f2838] rounded-lg">
              <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Search Volume</div>
              <div className="text-xl font-bold text-white tracking-tight">
                {primaryKw.volume.toLocaleString()}
              </div>
              <div className="text-[10px] text-[#6c798b] mt-0.5">Monthly queries</div>
            </div>

            <div className="p-3 bg-[#161c27] border border-[#1f2838] rounded-lg">
              <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Current Position</div>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-xl font-bold tracking-tight ${
                  primaryKw.position !== null && primaryKw.position <= 3 ? 'text-amber-400' :
                  primaryKw.position !== null && primaryKw.position <= 10 ? 'text-emerald-400' :
                  primaryKw.position !== null ? 'text-white' : 'text-[#6c798b]'
                }`}>
                  {primaryKw.position !== null ? `#${primaryKw.position}` : 'Not Ranking'}
                </span>
                {primaryKw.change !== null && primaryKw.change !== 0 && (
                  <span className={`text-xs font-semibold flex items-center ${
                    primaryKw.change > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {primaryKw.change > 0 ? (
                      <>
                        <ArrowUpRight className="w-3.5 h-3.5" />+{primaryKw.change}
                      </>
                    ) : (
                      <>
                        <ArrowDownRight className="w-3.5 h-3.5" />{primaryKw.change}
                      </>
                    )}
                  </span>
                )}

              </div>
              <div className="text-[10px] text-[#6c798b] mt-0.5">Google Top 100</div>
            </div>

            <div className="p-3 bg-[#161c27] border border-[#1f2838] rounded-lg">
              <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Difficulty (KD)</div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-white tracking-tight">
                  {Math.min(85, Math.round(primaryKw.volume / 12) + 20)}
                </span>
                <span className="text-xs text-[#6c798b]">/ 100</span>
              </div>
              <div className="text-[10px] text-[#6c798b] mt-0.5">Estimated difficulty</div>
            </div>

            <div className="p-3 bg-[#161c27] border border-[#1f2838] rounded-lg">
              <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Search Intent</div>
              <div className="text-sm font-bold text-white mt-1 capitalize">
                {primaryKw.intent}
              </div>
              <div className="text-[10px] text-[#6c798b] mt-0.5">High commercial readiness</div>
            </div>
          </div>
        </div>
      )}

      {/* Related & Ranking Keywords Table */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#1e2532] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Related & Secondary Keywords</h3>
            <p className="text-[11px] text-[#8e9aa8]">
              Queries where this product page is either ranking or detected as relevant.
            </p>
          </div>
          <span className="text-xs text-[#8e9aa8]">
            {relatedKws.length} Keywords Detected
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1e2532] bg-[#161c27]/60 text-[#8e9aa8] uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-semibold">Keyword</th>
                <th className="py-3 px-4 font-semibold text-right">Volume</th>
                <th className="py-3 px-4 font-semibold text-center">Position</th>
                <th className="py-3 px-4 font-semibold text-center">Change</th>
                <th className="py-3 px-4 font-semibold text-center">Intent</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e2532]">
              {relatedKws.map((kw) => (
                <tr key={kw.keyword} className="hover:bg-[#161c27]/50 transition">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{kw.keyword}</div>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-medium text-[#cbd5e1]">
                    {kw.volume.toLocaleString()}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className={`font-mono font-semibold ${
                      kw.position !== null && kw.position <= 3 ? 'text-amber-400' :
                      kw.position !== null && kw.position <= 10 ? 'text-emerald-400' :
                      kw.position !== null ? 'text-white' : 'text-[#6c798b]'
                    }`}>
                      {kw.position !== null ? `#${kw.position}` : '—'}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center font-mono">
                    {kw.change && kw.change > 0 ? (
                      <span className="text-emerald-400 font-medium inline-flex items-center gap-0.5">
                        <ArrowUpRight className="w-3.5 h-3.5" />+{kw.change}
                      </span>
                    ) : kw.change && kw.change < 0 ? (
                      <span className="text-rose-400 font-medium inline-flex items-center gap-0.5">
                        <ArrowDownRight className="w-3.5 h-3.5" />{kw.change}
                      </span>
                    ) : (
                      <span className="text-[#6c798b] inline-flex items-center">
                        <Minus className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded border capitalize ${getIntentBadge(kw.intent)}`}>
                      {kw.intent}
                    </span>
                  </td>


                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/keywords?search=${encodeURIComponent(kw.keyword)}`}
                      className="text-xs text-sky-400 hover:text-sky-300 font-medium inline-flex items-center gap-1 transition"
                    >
                      <span>Explore</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
