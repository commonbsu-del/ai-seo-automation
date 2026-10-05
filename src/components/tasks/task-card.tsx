import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  MoreHorizontal,
  Clock,
  User,
  Bot,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { TaskItem, TaskStatus } from '@/data/mock-tasks';
import { TaskPriorityBadge } from './task-priority-badge';

interface TaskCardProps {
  task: TaskItem;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export function TaskCard({ task, onStatusChange }: TaskCardProps) {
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

  const getAssigneeIcon = () => {
    switch (task.assigneeType) {
      case 'User':
        return <User className="w-3 h-3 text-[#A1A1AA]" />;
      case 'Agent':
        return <Bot className="w-3 h-3 text-emerald-400" />;
      case 'Team':
        return <Users className="w-3 h-3 text-blue-400" />;
      default:
        return <User className="w-3 h-3 text-[#71717A]" />;
    }
  };

  return (
    <div className="group relative rounded-lg border border-[#27272A] bg-[#121214] p-3 hover:border-[#3F3F46] transition-all shadow-xs">
      {/* Top Header: Priority Badge + Actions Menu */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <TaskPriorityBadge priority={task.priority} />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Task options"
            className="p-1 rounded text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-40 mt-1 w-44 rounded-md border border-[#27272A] bg-[#18181B] p-1.5 text-xs shadow-xl space-y-1 animate-in fade-in-80">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] px-2 py-0.5">
                Move Status
              </div>
              {(['To Do', 'In Progress', 'Blocked', 'Completed'] as TaskStatus[])
                .filter((s) => s !== task.status)
                .map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onStatusChange?.(task.id, status);
                    }}
                    className="w-full text-left px-2 py-1 rounded text-[11px] text-[#D4D4D8] hover:bg-[#27272A] hover:text-white transition-colors"
                  >
                    Move to {status}
                  </button>
                ))}
              <div className="border-t border-[#27272A] pt-1 mt-1">
                <Link
                  href={`/tasks/${task.id}`}
                  className="flex items-center justify-between px-2 py-1 rounded text-[11px] text-emerald-400 hover:bg-[#27272A] transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Task Title (clickable) */}
      <Link
        href={`/tasks/${task.id}`}
        className="block font-medium text-xs text-white hover:text-emerald-400 transition-colors line-clamp-2 leading-snug"
      >
        {task.title}
      </Link>

      {/* Related Entity */}
      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#71717A]">
        <span className="truncate max-w-[190px]">{task.entityLabel}</span>
      </div>

      {/* Bottom Metadata: Assignee + Due Date */}
      <div className="mt-2.5 pt-2 border-t border-[#27272A]/70 flex items-center justify-between text-[11px]">
        {/* Assignee */}
        <div className="flex items-center gap-1.5 text-[#A1A1AA]">
          {getAssigneeIcon()}
          <span className="truncate max-w-[100px]">{task.assignee}</span>
        </div>

        {/* Due Date */}
        <div className="flex items-center gap-1">
          {task.isOverdue ? (
            <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>{task.dueDate}</span>
            </span>
          ) : task.status === 'Completed' ? (
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3 h-3 shrink-0" />
              <span>Done</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[#71717A]">
              <Clock className="w-3 h-3 shrink-0" />
              <span>Due {task.dueDate}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
