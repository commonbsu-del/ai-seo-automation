import React from 'react';
import { ApprovalPriority } from '@/data/mock-approvals';

interface ApprovalPriorityBadgeProps {
  priority: ApprovalPriority;
  className?: string;
}

export function ApprovalPriorityBadge({ priority, className = '' }: ApprovalPriorityBadgeProps) {
  const getStyles = () => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'High':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Medium':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Low':
        return 'bg-zinc-800/80 text-zinc-400 border-zinc-700/60';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  const getDotColor = () => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-400';
      case 'High':
        return 'bg-amber-400';
      case 'Medium':
        return 'bg-blue-400';
      case 'Low':
        return 'bg-zinc-500';
      default:
        return 'bg-zinc-400';
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border ${getStyles()} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getDotColor()}`} />
      <span>{priority}</span>
    </span>
  );
}
