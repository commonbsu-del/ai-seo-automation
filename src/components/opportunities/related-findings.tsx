import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, AlertTriangle, TrendingDown, Layers, Link as LinkIcon, ShieldAlert } from 'lucide-react';
import { OpportunityRelatedFinding } from '@/data/mock-opportunities';

interface RelatedFindingsProps {
  findings: OpportunityRelatedFinding[];
}

export function RelatedFindings({ findings }: RelatedFindingsProps) {
  if (!findings || findings.length === 0) {
    return (
      <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 text-center">
        <p className="text-xs text-[#71717A]">No cross-specialist findings attached to this opportunity.</p>
      </div>
    );
  }

  const getFindingIcon = (type: OpportunityRelatedFinding['type']) => {
    switch (type) {
      case 'Ranking Drop':
        return <TrendingDown className="w-3.5 h-3.5 text-rose-400" />;
      case 'Product Issue':
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
      case 'Competitor Gap':
        return <Layers className="w-3.5 h-3.5 text-indigo-400" />;
      case 'Internal Link Deficit':
        return <LinkIcon className="w-3.5 h-3.5 text-cyan-400" />;
      case 'Technical Anomaly':
        return <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />;
      default:
        return <AlertTriangle className="w-3.5 h-3.5 text-[#A1A1AA]" />;
    }
  };

  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
          Related Findings ({findings.length})
        </h3>
        <span className="text-[11px] text-[#71717A]">Cross-specialist signals</span>
      </div>

      <div className="space-y-2.5">
        {findings.map((f, i) => (
          <div
            key={i}
            className="flex items-start justify-between gap-3 p-3 rounded-md bg-[#18181B]/60 border border-[#27272A]/70 hover:border-[#3F3F46] transition-colors"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="mt-0.5 p-1 rounded bg-[#27272A]/40 shrink-0">
                {getFindingIcon(f.type)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    {f.type}
                  </span>
                </div>
                <div className="text-xs font-medium text-white truncate mt-0.5">{f.title}</div>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5 line-clamp-2">{f.detail}</p>
              </div>
            </div>

            {f.href && (
              <Link
                href={f.href}
                className="shrink-0 inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-[#10B981] px-2 py-1 rounded hover:bg-[#27272A]/40 transition-colors"
              >
                <span>View</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
