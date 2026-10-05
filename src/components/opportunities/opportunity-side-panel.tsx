import React from 'react';
import { ExternalLink, CheckCircle2, XCircle, Bot, Tag, Calendar, Clock, Layers, Sparkles } from 'lucide-react';
import { OpportunityItem, OpportunityStatus } from '@/data/mock-opportunities';
import { OpportunityPriorityBadge } from './opportunity-priority-badge';

interface OpportunitySidePanelProps {
  opportunity: OpportunityItem;
  onRestore?: () => void;
  onStatusChange?: (status: OpportunityStatus) => void;
}

export function OpportunitySidePanel({
  opportunity,
  onRestore,
}: OpportunitySidePanelProps) {
  const isCompleted = opportunity.status === 'Completed';
  const isDismissed = opportunity.status === 'Dismissed';

  return (
    <div className="space-y-4">
      {/* Completed State Banner */}
      {isCompleted && (
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 text-emerald-400 mb-2">
            <CheckCircle2 className="w-4 h-4" />
            <h4 className="text-xs font-semibold uppercase tracking-wider">Opportunity Completed</h4>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between py-1 border-b border-emerald-500/10">
              <span className="text-[#A1A1AA]">Task:</span>
              <span className="text-white font-medium truncate max-w-[180px]">{opportunity.title}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-emerald-500/10">
              <span className="text-[#A1A1AA]">Completed:</span>
              <span className="text-[#D4D4D8]">{opportunity.completedAt || '5 Oct 2026'}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#A1A1AA]">Outcome:</span>
              <span className="text-[#A1A1AA] italic">Not measured yet</span>
            </div>
          </div>
        </div>
      )}

      {/* Dismissed State Banner */}
      {isDismissed && (
        <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-rose-400">
              <XCircle className="w-4 h-4" />
              <h4 className="text-xs font-semibold uppercase tracking-wider">Dismissed</h4>
            </div>
            {onRestore && (
              <button
                type="button"
                onClick={onRestore}
                className="text-[11px] text-[#A1A1AA] hover:text-white underline underline-offset-2 transition-colors cursor-pointer"
              >
                Restore
              </button>
            )}
          </div>
          <div className="text-xs text-[#A1A1AA]">
            <span className="text-[#71717A]">Reason: </span>
            <span className="text-white">{opportunity.dismissReason || 'Low strategic relevance'}</span>
          </div>
        </div>
      )}

      {/* Metadata Attributes Card */}
      <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4">
        <h4 className="text-xs font-semibold text-white tracking-wide uppercase mb-3.5 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#A1A1AA]" />
          Attributes
        </h4>

        <div className="space-y-3 text-xs">
          {/* Priority */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Priority</span>
            <OpportunityPriorityBadge priority={opportunity.priority} />
          </div>

          {/* Type */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Type</span>
            <div className="flex items-center gap-1.5 text-white font-medium">
              <Tag className="w-3 h-3 text-[#A1A1AA]" />
              <span>{opportunity.type}</span>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Status</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                opportunity.status === 'New'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : opportunity.status === 'Task Created'
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  : opportunity.status === 'In Progress'
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  : opportunity.status === 'Completed'
                  ? 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  : opportunity.status === 'Dismissed'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  : 'bg-zinc-800 text-[#D4D4D8] border border-zinc-700'
              }`}
            >
              {opportunity.status}
            </span>
          </div>

          {/* Affected Entity */}
          <div className="py-1 border-b border-[#27272A]/70">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[#71717A]">Affected Entity</span>
              <span className="text-[10px] text-[#A1A1AA] uppercase font-mono px-1.5 py-0.5 rounded bg-[#18181B] border border-[#27272A]">
                {opportunity.entityType}
              </span>
            </div>
            <div className="text-white font-medium truncate" title={opportunity.entityLabel}>
              {opportunity.entityLabel}
            </div>
          </div>

          {/* Affected URL */}
          {opportunity.entityUrl && (
            <div className="py-1 border-b border-[#27272A]/70">
              <span className="text-[#71717A] block mb-1">Affected URL</span>
              <div className="flex items-center justify-between gap-2 p-2 rounded bg-[#18181B] border border-[#27272A]">
                <code
                  className="text-[11px] text-[#10B981] font-mono truncate max-w-[190px]"
                  title={opportunity.entityUrl}
                >
                  {opportunity.entityUrl}
                </code>
                <a
                  href={opportunity.entityUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 p-1 rounded hover:bg-[#27272A] text-[#A1A1AA] hover:text-white transition-colors"
                  title="Open live URL"
                  aria-label="Open page"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Source Agent */}
          <div className="py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A] block mb-1">Source Agent</span>
            <div className="flex items-center gap-2 p-2 rounded bg-[#18181B] border border-[#27272A]">
              <Bot className="w-3.5 h-3.5 text-[#10B981]" />
              <div className="min-w-0">
                <div className="text-white font-medium text-[11px] truncate">
                  {opportunity.sourceAgent}
                </div>
                <div className="text-[10px] text-[#71717A] flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                  <span>Fresh detection</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-[#71717A] flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Created
              </span>
              <span className="text-[#D4D4D8]">{opportunity.createdAt}</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-[#71717A] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Last Updated
              </span>
              <span className="text-[#D4D4D8]">{opportunity.updatedAt}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
