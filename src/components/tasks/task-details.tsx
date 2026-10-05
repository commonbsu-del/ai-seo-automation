import React from 'react';
import { FileText, Lightbulb, CheckCircle2 } from 'lucide-react';
import { TaskDetailData } from '@/data/mock-tasks';

interface TaskDetailsProps {
  description: string;
  recommendation?: TaskDetailData['recommendation'];
}

export function TaskDetails({ description, recommendation }: TaskDetailsProps) {
  return (
    <div className="space-y-4">
      {/* Description Card */}
      <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4">
        <h3 className="text-xs font-semibold text-white tracking-wide uppercase mb-2 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#A1A1AA]" />
          Task Description
        </h3>
        <p className="text-xs text-[#D4D4D8] leading-relaxed">{description}</p>
      </div>

      {/* Recommended Action Card (if present from Opportunity) */}
      {recommendation && (
        <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
              Recommended Work
            </h3>
          </div>
          <p className="text-xs text-[#D4D4D8] leading-relaxed">
            {recommendation.summary}
          </p>

          {recommendation.focusPoints && recommendation.focusPoints.length > 0 && (
            <div className="pt-2 border-t border-[#27272A]/70 space-y-2">
              <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Execution Focus:
              </span>
              <ul className="space-y-1.5 text-xs text-[#D4D4D8]">
                {recommendation.focusPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
