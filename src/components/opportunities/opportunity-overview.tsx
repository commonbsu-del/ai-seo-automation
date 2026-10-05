import React from 'react';
import { HelpCircle } from 'lucide-react';

interface OpportunityOverviewProps {
  whyItExists: string;
}

export function OpportunityOverview({ whyItExists }: OpportunityOverviewProps) {
  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4">
      <div className="flex items-center gap-2 mb-2">
        <HelpCircle className="w-3.5 h-3.5 text-[#10B981]" />
        <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
          Why this opportunity exists
        </h3>
      </div>
      <p className="text-xs text-[#D4D4D8] leading-relaxed">
        {whyItExists}
      </p>
    </div>
  );
}
