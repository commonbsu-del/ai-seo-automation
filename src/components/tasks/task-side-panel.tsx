import React from 'react';
import Link from 'next/link';
import {
  Layers,
  Calendar,
  Clock,
  User,
  Bot,
  Users,
  ExternalLink,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { TaskItem } from '@/data/mock-tasks';
import { TaskPriorityBadge } from './task-priority-badge';

interface TaskSidePanelProps {
  task: TaskItem;
}

export function TaskSidePanel({ task }: TaskSidePanelProps) {
  const getAssigneeIcon = () => {
    switch (task.assigneeType) {
      case 'User':
        return <User className="w-3.5 h-3.5 text-[#A1A1AA]" />;
      case 'Agent':
        return <Bot className="w-3.5 h-3.5 text-emerald-400" />;
      case 'Team':
        return <Users className="w-3.5 h-3.5 text-blue-400" />;
      default:
        return <User className="w-3.5 h-3.5 text-[#71717A]" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Related Opportunity Origin Card */}
      {task.sourceOpportunityId && (
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Opportunity Origin</span>
          </div>
          <p className="text-xs text-[#D4D4D8]">
            This task was generated from intelligence opportunity:
          </p>
          <div className="pt-1">
            <Link
              href={`/opportunities/${task.sourceOpportunityId}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              <span>View Opportunity</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Approval Required Card if applicable */}
      {task.relatedApprovalId && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Approval Required</span>
          </div>
          <p className="text-xs text-[#D4D4D8]">
            Execution requires formal client/admin review before changes are approved for release.
          </p>
          <div className="pt-1">
            <Link
              href="/approvals"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 hover:underline"
            >
              <span>View in Approvals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Task Attributes Card */}
      <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 space-y-3.5">
        <h4 className="text-xs font-semibold text-white tracking-wide uppercase flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#A1A1AA]" />
          Attributes
        </h4>

        <div className="space-y-3 text-xs">
          {/* Priority */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Priority</span>
            <TaskPriorityBadge priority={task.priority} />
          </div>

          {/* Status */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Status</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                task.status === 'Completed'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : task.status === 'In Progress'
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  : task.status === 'Blocked'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  : 'bg-zinc-800 text-zinc-300 border-zinc-700'
              }`}
            >
              {task.status}
            </span>
          </div>

          {/* Assignee */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Assignee</span>
            <div className="flex items-center gap-1.5 text-white font-medium">
              {getAssigneeIcon()}
              <span>{task.assignee}</span>
            </div>
          </div>

          {/* Task Type */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Type</span>
            <span className="text-white font-medium">{task.type}</span>
          </div>

          {/* Related Entity */}
          <div className="py-1 border-b border-[#27272A]/70">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[#71717A]">Related Entity</span>
              <span className="text-[10px] text-[#A1A1AA] uppercase font-mono px-1.5 py-0.5 rounded bg-[#18181B] border border-[#27272A]">
                {task.entityType}
              </span>
            </div>
            <div className="text-white font-medium truncate" title={task.entityLabel}>
              {task.entityLabel}
            </div>
            {task.entityUrl && (
              <div className="mt-1 flex items-center justify-between gap-2 p-2 rounded bg-[#18181B] border border-[#27272A]">
                <code className="text-[11px] text-[#10B981] font-mono truncate max-w-[200px]">
                  {task.entityUrl}
                </code>
                <Link
                  href={task.entityUrl}
                  className="shrink-0 p-0.5 rounded hover:bg-[#27272A] text-[#A1A1AA] hover:text-white"
                  title="Open entity link"
                >
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>

          {/* Source */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Source</span>
            <span className="text-[#D4D4D8]">{task.source}</span>
          </div>

          {/* Due Date */}
          <div className="flex items-center justify-between py-1 border-b border-[#27272A]/70">
            <span className="text-[#71717A]">Due Date</span>
            <span
              className={`font-medium ${
                task.isOverdue
                  ? 'text-rose-400'
                  : task.status === 'Completed'
                  ? 'text-emerald-400'
                  : 'text-white'
              }`}
            >
              {task.dueDate}
            </span>
          </div>

          {/* Timestamps */}
          <div className="space-y-1 pt-1 text-[11px]">
            <div className="flex justify-between text-[#71717A]">
              <span>Created:</span>
              <span className="text-[#D4D4D8]">{task.createdAt}</span>
            </div>
            <div className="flex justify-between text-[#71717A]">
              <span>Updated:</span>
              <span className="text-[#D4D4D8]">{task.updatedAt}</span>
            </div>
            {task.completedAt && (
              <div className="flex justify-between text-[#71717A]">
                <span>Completed:</span>
                <span className="text-emerald-400 font-medium">{task.completedAt}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
