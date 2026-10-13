'use client';

import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  TaskItem,
  TaskStatus,
  TaskPriority,
} from '@/data/mock-tasks';
import { TasksHeader } from './tasks-header';
import { TasksSummary, TaskSummaryFilter } from './tasks-summary';
import {
  TasksToolbar,
  TasksFilterState,
  TasksColumnVisibility,
} from './tasks-toolbar';
import { TasksList } from './tasks-list';
import { TasksBoard } from './tasks-board';
import { NewTaskSheet } from './new-task-sheet';

const INITIAL_FILTERS: TasksFilterState = {
  search: '',
  priority: 'all',
  status: 'all',
  assignee: 'all',
  type: 'all',
  entity: 'all',
  dueDate: 'all',
};

const INITIAL_COLUMNS: TasksColumnVisibility = {
  task: true,
  priority: true,
  status: true,
  assignee: true,
  entity: true,
  source: true,
  dueDate: true,
  updated: true,
  actions: true,
};

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

import { useActiveClient } from '@/contexts/client-context';

export function TasksPageContent({ initialTasks }: { initialTasks?: TaskItem[] }) {
  const { activeClient } = useActiveClient();
  const clientName = activeClient?.name || 'Wexley';

  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    initialTasks !== undefined ? initialTasks : []
  );

  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [filters, setFilters] = useState<TasksFilterState>(INITIAL_FILTERS);
  const [columns, setColumns] = useState<TasksColumnVisibility>(INITIAL_COLUMNS);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const pageSize = 20;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Fetch tasks from Supabase
  const fetchTasks = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      setIsLoading(true);
      try {
        const res = await fetch(`/api/seo/tasks?clientId=${encodeURIComponent(cid)}&pageSize=100`);
        if (!res.ok) throw new Error('Failed to load tasks from database.');
        const json = await res.json();
        if (json?.ok && Array.isArray(json.data)) {
          setTasks(json.data);
        }
      } catch (err) {
        console.error('Failed to load tasks:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [activeClient?.id]
  );

  // Client switching
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (activeClient?.id && lastClientIdRef.current && lastClientIdRef.current !== activeClient.id) {
      lastClientIdRef.current = activeClient.id;
      setTasks([]);
      setCurrentPage(1);
      fetchTasks(activeClient.id);
    } else if (activeClient?.id) {
      lastClientIdRef.current = activeClient.id;
    }
  }, [activeClient?.id, fetchTasks]);

  // KPIs dynamically computed from active client task list
  const kpis = useMemo(() => {
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'To Do').length,
      inProgress: tasks.filter((t) => t.status === 'In Progress').length,
      overdue: tasks.filter((t) => t.isOverdue && t.status !== 'Completed').length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
    };
  }, [tasks]);

  // Handle Summary metric filter clicks
  const handleSummaryFilterClick = (filterKey: TaskSummaryFilter) => {
    if (filterKey === 'all') {
      setFilters((prev) => ({ ...prev, status: 'all' }));
    } else if (filterKey === 'overdue') {
      setFilters((prev) => ({ ...prev, status: 'overdue' }));
    } else {
      setFilters((prev) => ({ ...prev, status: filterKey }));
    }
  };

  // Filter and Sort logic
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          task.title.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q) ||
          task.entityLabel.toLowerCase().includes(q) ||
          task.assignee.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Priority
      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false;
      }

      // Status
      if (filters.status !== 'all') {
        if (filters.status === 'overdue') {
          if (!task.isOverdue || task.status === 'Completed') return false;
        } else if (task.status !== filters.status) {
          return false;
        }
      }

      // Assignee
      if (filters.assignee !== 'all') {
        if (filters.assignee === 'Unassigned' && task.assignee !== 'Unassigned') return false;
        if (!task.assignee.toLowerCase().includes(filters.assignee.toLowerCase())) return false;
      }

      // Type
      if (filters.type !== 'all' && task.type !== filters.type) {
        return false;
      }

      // Entity
      if (filters.entity !== 'all' && task.entityType !== filters.entity) {
        return false;
      }

      // Due Date
      if (filters.dueDate !== 'all') {
        if (filters.dueDate === 'today' && !task.dueDate.toLowerCase().includes('today')) return false;
        if (filters.dueDate === 'tomorrow' && !task.dueDate.toLowerCase().includes('tomorrow')) return false;
        if (filters.dueDate === 'overdue' && (!task.isOverdue || task.status === 'Completed')) return false;
      }

      return true;
    });
  }, [tasks, filters]);

  // Default Sort: Overdue first, then Critical -> High -> Medium -> Low, then newest
  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      // Overdue first
      if (a.isOverdue && a.status !== 'Completed' && (!b.isOverdue || b.status === 'Completed')) return -1;
      if (b.isOverdue && b.status !== 'Completed' && (!a.isOverdue || a.status === 'Completed')) return 1;

      // Priority
      const prioDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (prioDiff !== 0) return prioDiff;

      // Completed to bottom
      if (a.status === 'Completed' && b.status !== 'Completed') return 1;
      if (b.status === 'Completed' && a.status !== 'Completed') return -1;

      return 0;
    });
  }, [filteredTasks]);

  // Pagination for list view
  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTasks.slice(start, start + pageSize);
  }, [sortedTasks, currentPage, pageSize]);

  const totalPages = Math.ceil(sortedTasks.length / pageSize) || 1;

  // Actions
  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const isDone = newStatus === 'Completed';
          return {
            ...t,
            status: newStatus,
            updatedAt: 'Just now',
            completedAt: isDone ? 'Today, 12:45 PM' : undefined,
            isOverdue: isDone ? false : t.isOverdue,
          };
        }
        return t;
      })
    );

    const dbStatusMap: Record<string, 'open' | 'in_progress' | 'awaiting_approval' | 'completed' | 'cancelled'> = {
      'To Do': 'open',
      'In Progress': 'in_progress',
      Blocked: 'awaiting_approval',
      Completed: 'completed',
      Cancelled: 'cancelled',
    };

    if (activeClient?.id) {
      await fetch('/api/seo/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          task_id: taskId,
          status: dbStatusMap[newStatus] || 'open',
        }),
      }).catch(() => null);
    }

    showToast(`Task status updated to "${newStatus}"`);
  };

  const handleDeleteTask = (taskId: string) => {
    const taskToDelete = tasks.find((t) => t.id === taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast(`Task "${taskToDelete?.title || taskId}" removed from backlog.`);
  };

  const handleTaskCreated = (newTask: TaskItem) => {
    setTasks((prev) => [newTask, ...prev]);
    showToast(`Task "${newTask.title}" created successfully!`);
  };

  const handleColumnToggle = (columnKey: keyof TasksColumnVisibility) => {
    setColumns((prev) => ({ ...prev, [columnKey]: !prev[columnKey] }));
  };

  const handleExport = () => {
    showToast('Exporting 23 tasks as CSV report...');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#EDEDED] p-4 md:p-6 lg:p-8 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#18181B] border border-emerald-500/40 text-xs text-white shadow-xl shadow-black/60 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <TasksHeader
        clientName={clientName}
        onNewTask={() => setIsNewTaskOpen(true)}
        onExport={handleExport}
      />

      {/* Compact Summary KPIs */}
      <TasksSummary
        total={kpis.total}
        todo={kpis.todo}
        inProgress={kpis.inProgress}
        overdue={kpis.overdue}
        completed={kpis.completed}
        activeFilter={filters.status as TaskSummaryFilter}
        onSelectFilter={handleSummaryFilterClick}
      />

      {/* Toolbar */}
      <TasksToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={filters}
        onFilterChange={setFilters}
        columns={columns}
        onColumnToggle={handleColumnToggle}
        onExport={handleExport}
        totalResults={sortedTasks.length}
      />

      {/* Main Content: List or Board */}
      {isLoading ? (
        <div className="rounded-lg border border-[#27272A] bg-[#121214] p-12 text-center text-[#71717A] text-sm">
          Loading tasks from Supabase...
        </div>
      ) : sortedTasks.length === 0 ? (
        <div className="rounded-lg border border-[#27272A] bg-[#121214] p-12 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center mx-auto text-[#71717A]">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-white">No tasks match your filters</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Try adjusting search terms, priority, or status filters to view optimization tasks.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters(INITIAL_FILTERS)}
            className="text-xs border-[#27272A] text-emerald-400 hover:text-emerald-300 cursor-pointer"
          >
            Clear Filters
          </Button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-4">
          <TasksList
            tasks={paginatedTasks}
            columns={columns}
            onStatusChange={handleStatusChange}
            onDeleteTask={handleDeleteTask}
          />

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717A] px-1">
            <span>
              Showing {Math.min((currentPage - 1) * pageSize + 1, sortedTasks.length)}–
              {Math.min(currentPage * pageSize, sortedTasks.length)} of {sortedTasks.length} tasks
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-7 text-xs border-[#27272A] bg-[#121214] text-[#D4D4D8] disabled:opacity-40"
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                    currentPage === i + 1
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'text-[#71717A] hover:text-white hover:bg-[#18181B]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-7 text-xs border-[#27272A] bg-[#121214] text-[#D4D4D8] disabled:opacity-40"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <TasksBoard
          tasks={sortedTasks}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* New Task Slide-over Sheet */}
      <NewTaskSheet
        isOpen={isNewTaskOpen}
        onClose={() => setIsNewTaskOpen(false)}
        onTaskCreated={handleTaskCreated}
      />
    </div>
  );
}
