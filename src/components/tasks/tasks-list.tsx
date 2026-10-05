import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Sparkles,
  Edit,
  Trash2,
} from 'lucide-react';
import { TaskItem, TaskStatus } from '@/data/mock-tasks';
import { TaskPriorityBadge } from './task-priority-badge';
import { TasksColumnVisibility } from './tasks-toolbar';

interface TasksListProps {
  tasks: TaskItem[];
  columns: TasksColumnVisibility;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
  onDeleteTask?: (taskId: string) => void;
}

export function TasksList({ tasks, columns, onStatusChange, onDeleteTask }: TasksListProps) {
  const router = useRouter();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenuId(null);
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

  const getAssigneeIcon = (type: TaskItem['assigneeType']) => {
    switch (type) {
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
    <div className="rounded-lg border border-[#27272A] bg-[#121214] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#27272A] bg-[#18181B]/60 text-[11px] uppercase tracking-wider text-[#71717A]">
              <th className="py-3 px-4 font-medium min-w-[220px]">Task</th>
              {columns.priority && <th className="py-3 px-3 font-medium">Priority</th>}
              {columns.status && <th className="py-3 px-3 font-medium">Status</th>}
              {columns.assignee && <th className="py-3 px-3 font-medium">Assignee</th>}
              {columns.entity && <th className="py-3 px-3 font-medium">Related Entity</th>}
              {columns.source && <th className="py-3 px-3 font-medium">Source</th>}
              {columns.dueDate && <th className="py-3 px-3 font-medium">Due Date</th>}
              {columns.updated && <th className="py-3 px-3 font-medium">Updated</th>}
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272A]/70">
            {tasks.map((task) => {
              const isMenuOpen = activeMenuId === task.id;

              return (
                <tr
                  key={task.id}
                  className="hover:bg-[#18181B]/40 transition-colors group"
                >
                  {/* Task Title & Description */}
                  <td className="py-3 px-4">
                    <div className="min-w-0">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="font-medium text-white hover:text-emerald-400 transition-colors block truncate max-w-[320px]"
                        title={task.title}
                      >
                        {task.title}
                      </Link>
                      <p className="text-[11px] text-[#71717A] truncate max-w-[320px] mt-0.5">
                        {task.description}
                      </p>
                    </div>
                  </td>

                  {/* Priority */}
                  {columns.priority && (
                    <td className="py-3 px-3">
                      <TaskPriorityBadge priority={task.priority} />
                    </td>
                  )}

                  {/* Status */}
                  {columns.status && (
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${getStatusBadge(
                          task.status
                        )}`}
                      >
                        {task.status}
                      </span>
                    </td>
                  )}

                  {/* Assignee */}
                  {columns.assignee && (
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5 text-xs text-[#D4D4D8]">
                        {getAssigneeIcon(task.assigneeType)}
                        <span className="truncate max-w-[120px]">{task.assignee}</span>
                      </div>
                    </td>
                  )}

                  {/* Related Entity */}
                  {columns.entity && (
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 text-xs text-[#D4D4D8]">
                        <span className="truncate max-w-[160px]" title={task.entityLabel}>
                          {task.entityLabel}
                        </span>
                        {task.entityUrl && (
                          <Link
                            href={task.entityUrl}
                            className="text-[#71717A] hover:text-emerald-400 p-0.5 rounded transition-colors"
                            title="Open related entity"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </td>
                  )}

                  {/* Source */}
                  {columns.source && (
                    <td className="py-3 px-3">
                      <span className="text-[11px] text-[#A1A1AA] bg-[#18181B] px-1.5 py-0.5 rounded border border-[#27272A]">
                        {task.source}
                      </span>
                    </td>
                  )}

                  {/* Due Date */}
                  {columns.dueDate && (
                    <td className="py-3 px-3">
                      {task.isOverdue ? (
                        <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px]">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          <span>{task.dueDate}</span>
                        </span>
                      ) : task.status === 'Completed' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px]">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>{task.dueDate}</span>
                        </span>
                      ) : (
                        <span className="text-[#A1A1AA] text-[11px]">{task.dueDate}</span>
                      )}
                    </td>
                  )}

                  {/* Updated */}
                  {columns.updated && (
                    <td className="py-3 px-3 text-[11px] text-[#71717A]">
                      {task.updatedAt}
                    </td>
                  )}

                  {/* Actions Dropdown */}
                  <td className="py-3 px-4 text-right">
                    <div className="relative inline-block" ref={isMenuOpen ? menuRef : null}>
                      <button
                        type="button"
                        onClick={() => setActiveMenuId(isMenuOpen ? null : task.id)}
                        aria-label="Actions"
                        className="p-1 rounded text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-0 z-40 mt-1 w-48 rounded-lg border border-[#27272A] bg-[#18181B] p-1.5 text-xs shadow-xl space-y-1 text-left animate-in fade-in-80">
                          <Link
                            href={`/tasks/${task.id}`}
                            className="flex items-center gap-2 px-2.5 py-1.5 rounded text-[#D4D4D8] hover:bg-[#27272A] hover:text-white transition-colors"
                          >
                            <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                            <span>View Task</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              router.push(`/manager?prompt=${encodeURIComponent(`Help me complete this task: ${task.title}`)}`);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-[#D4D4D8] hover:bg-[#27272A] hover:text-white transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>Ask SEO Manager</span>
                          </button>

                          {task.entityUrl && (
                            <Link
                              href={task.entityUrl}
                              className="flex items-center gap-2 px-2.5 py-1.5 rounded text-[#D4D4D8] hover:bg-[#27272A] hover:text-white transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                              <span>Open Entity</span>
                            </Link>
                          )}

                          <div className="border-t border-[#27272A] my-1 pt-1">
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A] px-2.5 py-0.5">
                              Status
                            </div>
                            {(['To Do', 'In Progress', 'Blocked', 'Completed'] as TaskStatus[])
                              .filter((s) => s !== task.status)
                              .map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onStatusChange?.(task.id, status);
                                  }}
                                  className="w-full text-left px-2.5 py-1 rounded text-[11px] text-[#A1A1AA] hover:bg-[#27272A] hover:text-white transition-colors cursor-pointer"
                                >
                                  Mark {status}
                                </button>
                              ))}
                          </div>

                          {onDeleteTask && (
                            <div className="border-t border-[#27272A] my-1 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onDeleteTask(task.id);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1 rounded text-[11px] text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Cancel / Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
