import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { OpportunityRelatedKeyword } from '@/data/mock-opportunities';

interface RelatedKeywordsProps {
  keywords: OpportunityRelatedKeyword[];
  entityLabel?: string;
}

export function RelatedKeywords({ keywords, entityLabel }: RelatedKeywordsProps) {
  if (!keywords || keywords.length === 0) {
    return (
      <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 text-center">
        <p className="text-xs text-[#71717A]">No directly mapped keywords for this opportunity.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#27272A] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-[#A1A1AA]" />
          <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
            Related Keywords ({keywords.length})
          </h3>
        </div>
        <Link
          href={`/keywords${entityLabel ? `?q=${encodeURIComponent(entityLabel)}` : ''}`}
          className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-[#10B981] transition-colors"
        >
          <span>View in Keywords</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#27272A] bg-[#18181B]/50 text-[11px] uppercase tracking-wider text-[#71717A]">
              <th className="py-2.5 px-4 font-medium">Keyword</th>
              <th className="py-2.5 px-4 font-medium text-right">Volume</th>
              <th className="py-2.5 px-4 font-medium text-right">Difficulty</th>
              <th className="py-2.5 px-4 font-medium text-center">Current Rank</th>
              <th className="py-2.5 px-4 font-medium text-right">Intent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272A]/60">
            {keywords.map((kw, i) => (
              <tr key={i} className="hover:bg-[#18181B]/40 transition-colors">
                <td className="py-2.5 px-4 font-medium text-[#F4F4F5]">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate max-w-[220px]">{kw.keyword}</span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[#D4D4D8]">
                  {kw.volume.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">
                  <span
                    className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      kw.difficulty > 50
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-emerald-500/10 text-emerald-400'
                    }`}
                  >
                    KD {kw.difficulty}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-center tabular-nums">
                  {kw.currentPosition !== null ? (
                    <span className="font-semibold text-white">#{kw.currentPosition}</span>
                  ) : (
                    <span className="text-[#71717A] text-[11px]">Not Ranking</span>
                  )}
                </td>
                <td className="py-2.5 px-4 text-right">
                  <span className="text-[11px] text-[#A1A1AA] capitalize">
                    {kw.intent}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
