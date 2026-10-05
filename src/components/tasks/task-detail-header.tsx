import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Sparkles,
  Play,
  CheckCircle2,
  AlertOctagon,
  MoreHorizontal,
  Edit,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskItem, TaskStatus } from '@/data/mock-tasks';
import { TaskPriorityBadge } from './task-priority-badge';

interface TaskDetailHeaderProps {
  task: TaskItem;
  onStatusChange: (status: TaskStatus) => void;
  onEdit?: () => void;
}

export function TaskDetailHeader({ task, onStatusChange, onEdit }: TaskDetailHeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'To Do':
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
      case 'In Progress':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Blocked':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-[#27272A]">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-white">{task.title}</h1>
          <TaskPriorityBadge priority={task.priority} />
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-medium border ${getStatusBadge(
              task.status
            )}`}
          >
            {task.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#71717A]">
          <span>Source: {task.source}</span>
          <span>•</span>
          <span>Assignee: {task.assignee}</span>
          <span>•</span>
          <span>Due: {task.dueDate}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Ask SEO Manager */}
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            router.push(
              `/manager?prompt=${encodeURIComponent(
                `Help me complete the SEO task: ${task.title}`
              )}`
            )
          }
          className="gap-1.5 text-xs h-8 border-[#27272A] bg-[#121214] text-[#D4D4D8] hover:bg-[#18181B] hover:text-white"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Ask SEO Manager</span>
        </Button>

        {/* Primary Status Action */}
        {task.status === 'To Do' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onStatusChange('In Progress')}
            className="gap-1.5 text-xs h-8 font-medium cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Start Task</span>
          </Button>
        )}

        {task.status === 'In Progress' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onStatusChange('Completed')}
            className="gap-1.5 text-xs h-8 font-medium bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark Completed</span>
          </Button>
        )}

        {task.status === 'Blocked' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onStatusChange('In Progress')}
            className="gap-1.5 text-xs h-8 font-medium cursor-pointer"
          >
            <span>Resume Task</span>
          </Button>
        )}

        {task.status === 'Completed' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        )}

        {/* Edit Button */}
        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            className="gap-1.5 text-xs h-8 border-[#27272A] bg-[#121214] text-[#D4D4D8] hover:bg-[#18181B]"
          >
            <Edit className="w-3 h-3" />
            <span>Edit</span>
          </Button>
        )}

        {/* Status Dropdown Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More task options"
            className="p-2 rounded-md border border-[#27272A] bg-[#121214] text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-50 mt-1 w-48 rounded-lg border border-[#27272A] bg-[#18181B] p-1.5 text-xs shadow-xl space-y-1 animate-in fade-in-80 text-left">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] px-2.5 py-1">
                Change Status
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onStatusChange('To Do');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-[#D4D4D8] hover:bg-[#27272A] hover:text-white transition-colors"
              >
                Move Back to To Do
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onStatusChange('In Progress');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-[#D4D4D8] hover:bg-[#27272A] hover:text-white transition-colors"
              >
                Move to In Progress
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onStatusChange('Blocked');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-rose-400 hover:bg-[#27272A] transition-colors"
              >
                Mark as Blocked
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onStatusChange('Completed');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-emerald-400 hover:bg-[#27272A] transition-colors"
              >
                Mark as Completed
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
