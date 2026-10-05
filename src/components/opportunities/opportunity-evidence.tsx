'use client';

import * as React from 'react';
import {
  TrendingDown,
  KeyRound,
  FileText,
  Building2,
  ShieldAlert,
} from 'lucide-react';
import type { OpportunityEvidenceItem } from '@/data/mock-opportunities';

export interface OpportunityEvidenceProps {
  evidence: OpportunityEvidenceItem[];
}

export function OpportunityEvidence({ evidence }: OpportunityEvidenceProps) {
  const getCategoryIcon = (category: OpportunityEvidenceItem['category']) => {
    switch (category) {
      case 'Ranking Evidence':
        return <TrendingDown className="h-3.5 w-3.5 text-rose-500" />;
      case 'Keyword Evidence':
        return <KeyRound className="h-3.5 w-3.5 text-amber-500" />;
      case 'Page Evidence':
        return <FileText className="h-3.5 w-3.5 text-blue-500" />;
      case 'Competitor Evidence':
        return <Building2 className="h-3.5 w-3.5 text-violet-500" />;
      default:
        return <ShieldAlert className="h-3.5 w-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
        Supporting Intelligence Evidence
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {evidence.map((ev, i) => (
          <div
            key={i}
            className="rounded-lg border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 space-y-2"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-1.5">
                {getCategoryIcon(ev.category)}
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {ev.category}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">
                Verified
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {ev.description}
            </p>

            <div className="space-y-1.5 pt-1">
              {ev.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-1.5 rounded bg-slate-50/70 dark:bg-slate-950/40 text-xs"
                >
                  <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                    {item.label}
                  </span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 font-medium text-[11px]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
