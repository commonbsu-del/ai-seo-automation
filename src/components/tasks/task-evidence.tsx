import React from 'react';
import { Database, Search, Globe, TrendingDown, Layers } from 'lucide-react';
import { TaskDetailData } from '@/data/mock-tasks';

interface TaskEvidenceProps {
  evidence?: TaskDetailData['evidence'];
}

export function TaskEvidence({ evidence }: TaskEvidenceProps) {
  if (!evidence || evidence.length === 0) {
    return (
      <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 text-center">
        <p className="text-xs text-[#71717A]">No structured diagnostic evidence attached.</p>
      </div>
    );
  }

  const getCategoryIcon = (category: string) => {
    if (category.toLowerCase().includes('keyword')) {
      return <Search className="w-3.5 h-3.5 text-blue-400" />;
    }
    if (category.toLowerCase().includes('page')) {
      return <Globe className="w-3.5 h-3.5 text-emerald-400" />;
    }
    if (category.toLowerCase().includes('competitor')) {
      return <Layers className="w-3.5 h-3.5 text-indigo-400" />;
    }
    return <Database className="w-3.5 h-3.5 text-amber-400" />;
  };

  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 space-y-3.5">
      <div className="flex items-center gap-2">
        <Database className="w-3.5 h-3.5 text-[#A1A1AA]" />
        <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
          Supporting Evidence ({evidence.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {evidence.map((block, i) => (
          <div
            key={i}
            className="rounded-md border border-[#27272A]/80 bg-[#18181B]/50 p-3 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-white pb-1.5 border-b border-[#27272A]/70">
              {getCategoryIcon(block.category)}
              <span>{block.category}</span>
            </div>

            <dl className="space-y-1.5 text-xs">
              {block.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start gap-2 py-0.5">
                  <dt className="text-[#71717A] shrink-0">{item.label}:</dt>
                  <dd className="font-mono text-[#EDEDED] text-right truncate">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
