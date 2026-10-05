import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { ApprovalItem } from '@/data/mock-approvals';

interface ChangeComparisonProps {
  approval: ApprovalItem;
}

export function ChangeComparison({ approval }: ChangeComparisonProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const isLongContent =
    approval.currentValue.length > 250 || approval.recommendedValue.length > 250;

  const handleCopyRecommended = () => {
    navigator.clipboard.writeText(approval.recommendedValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
            Current → Recommended Comparison
          </h3>
        </div>
        <button
          type="button"
          onClick={handleCopyRecommended}
          className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy Recommended</span>
            </>
          )}
        </button>
      </div>

      {/* Comparison Grid with Visual Transition */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
        {/* Current State Block */}
        <div className="rounded-lg border border-[#27272A] bg-[#18181B]/60 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#27272A]/70">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                Current Value
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                Live Storefront
              </span>
            </div>

            <div
              className={`text-xs text-[#D4D4D8] leading-relaxed break-words font-sans ${
                isLongContent && !isExpanded ? 'max-h-36 overflow-hidden relative' : ''
              }`}
            >
              {approval.diffHighlight?.currentHighlight ? (
                <>
                  <span>
                    {approval.currentValue.replace(
                      approval.diffHighlight.currentHighlight,
                      ''
                    )}
                  </span>
                  <span className="bg-rose-500/20 text-rose-300 px-1 py-0.5 rounded border border-rose-500/30 line-through">
                    {approval.diffHighlight.currentHighlight}
                  </span>
                </>
              ) : (
                approval.currentValue
              )}
            </div>
          </div>
        </div>

        {/* Recommended State Block */}
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-emerald-500/20">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Recommended Value
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium border border-emerald-500/30">
                Proposed Target
              </span>
            </div>

            <div
              className={`text-xs text-white leading-relaxed break-words font-sans ${
                isLongContent && !isExpanded ? 'max-h-36 overflow-hidden relative' : ''
              }`}
            >
              {approval.diffHighlight?.recommendedHighlight ? (
                <>
                  <span>
                    {approval.recommendedValue.replace(
                      approval.diffHighlight.recommendedHighlight,
                      ''
                    )}
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 font-semibold px-1 py-0.5 rounded border border-emerald-500/40">
                    {approval.diffHighlight.recommendedHighlight}
                  </span>
                </>
              ) : (
                approval.recommendedValue
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Show Full / Collapse toggle for long contents */}
      {isLongContent && (
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3 h-3" />
                <span>Show Less</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3" />
                <span>Show Full Content Comparison</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
