import React from 'react';
import { Button } from '@/components/ui/button';
import {
  ApprovalItem,
  ApprovalStatus,
} from '@/data/mock-approvals';
import { ApprovalPriorityBadge } from './approval-priority-badge';

interface ApprovalsListProps {
  approvals: ApprovalItem[];
  onSelectApproval: (approval: ApprovalItem) => void;
  onApproveQuick: (id: string, e: React.MouseEvent) => void;
  onRejectQuick: (approval: ApprovalItem, e: React.MouseEvent) => void;
}

export function ApprovalsList({
  approvals,
  onSelectApproval,
  onApproveQuick,
  onRejectQuick,
}: ApprovalsListProps) {
  const getStatusBadge = (status: ApprovalStatus) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Approved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Edited':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#27272A] bg-[#18181B]/60 text-[11px] uppercase tracking-wider text-[#71717A]">
              <th className="py-3 px-4 font-medium min-w-[220px]">Change</th>
              <th className="py-3 px-3 font-medium">Entity</th>
              <th className="py-3 px-3 font-medium">Type</th>
              <th className="py-3 px-3 font-medium">Priority</th>
              <th className="py-3 px-3 font-medium">Requested By</th>
              <th className="py-3 px-3 font-medium">Requested</th>
              <th className="py-3 px-3 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272A]/70">
            {approvals.map((item) => (
              <tr
                key={item.id}
                onClick={() => onSelectApproval(item)}
                className="hover:bg-[#18181B]/40 transition-colors group cursor-pointer"
              >
                {/* Change Title & Proposed Preview */}
                <td className="py-3 px-4">
                  <div className="min-w-0">
                    <span className="font-medium text-white group-hover:text-emerald-400 transition-colors block truncate max-w-[280px]">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-[#71717A] truncate block max-w-[280px] mt-0.5">
                      Target: {item.recommendedValue}
                    </span>
                  </div>
                </td>

                {/* Entity */}
                <td className="py-3 px-3">
                  <div className="text-xs text-[#D4D4D8] truncate max-w-[150px]" title={item.entityLabel}>
                    {item.entityLabel}
                  </div>
                  <span className="text-[10px] text-[#71717A]">{item.entityType}</span>
                </td>

                {/* Type */}
                <td className="py-3 px-3">
                  <span className="text-[11px] text-[#D4D4D8] px-1.5 py-0.5 rounded bg-[#18181B] border border-[#27272A]">
                    {item.changeType}
                  </span>
                </td>

                {/* Priority */}
                <td className="py-3 px-3">
                  <ApprovalPriorityBadge priority={item.priority} />
                </td>

                {/* Requested By */}
                <td className="py-3 px-3 text-xs text-[#A1A1AA]">
                  <span className="truncate max-w-[120px] block">{item.requestedBy}</span>
                </td>

                {/* Requested Date */}
                <td className="py-3 px-3 text-[11px] text-[#71717A]">
                  {item.requestedAt}
                </td>

                {/* Status */}
                <td className="py-3 px-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${getStatusBadge(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1.5">
                    {item.status === 'Pending' ? (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={(e) => onApproveQuick(item.id, e)}
                          className="h-6 px-2 text-[11px] font-medium bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => onRejectQuick(item, e)}
                          className="h-6 px-2 text-[11px] border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectApproval(item)}
                        className="h-6 px-2 text-[11px] border-[#27272A] text-[#A1A1AA] hover:text-white"
                      >
                        Review
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
