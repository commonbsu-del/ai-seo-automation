'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { TaskDetailData, TaskItem, TaskStatus } from '@/data/mock-tasks';
import { TaskDetailHeader } from './task-detail-header';
import { TaskDetails } from './task-details';
import { TaskEvidence } from './task-evidence';
import { TaskNotes } from './task-notes';
import { TaskActivity } from './task-activity';
import { TaskSidePanel } from './task-side-panel';

interface TaskDetailPageProps {
  initialData: TaskDetailData;
}

export function TaskDetailPage({ initialData }: TaskDetailPageProps) {
  const [data, setData] = useState<TaskDetailData>(initialData);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    const isDone = newStatus === 'Completed';
    setData((prev) => ({
      ...prev,
      task: {
        ...prev.task,
        status: newStatus,
        updatedAt: 'Just now',
        completedAt: isDone ? '5 Oct 2026' : undefined,
        isOverdue: isDone ? false : prev.task.isOverdue,
      },
      activity: [
        {
          id: `act-${Date.now()}`,
          timestamp: 'Just now',
          description: `Task status changed to ${newStatus}`,
          actor: 'Akhil (Agency Admin)',
        },
        ...prev.activity,
      ],
    }));
    showToast(`Task status marked as "${newStatus}"`);
  };

  const task = data.task;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#EDEDED] pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#18181B] border border-emerald-500/40 text-xs text-white shadow-xl shadow-black/60 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Breadcrumb Navigation */}
      <div className="border-b border-[#27272A] bg-[#09090B]/80 px-6 py-2.5">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tasks</span>
        </Link>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {/* Header */}
        <TaskDetailHeader
          task={task}
          onStatusChange={handleStatusChange}
        />

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Content Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Description & Recommended Action */}
            <TaskDetails
              description={task.description}
              recommendation={data.recommendation}
            />

            {/* Evidence */}
            <TaskEvidence evidence={data.evidence} />

            {/* Collaborative Notes */}
            <TaskNotes initialNotes={data.notes} />

            {/* Activity History */}
            <TaskActivity activity={data.activity} />
          </div>

          {/* Side Panel (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <TaskSidePanel task={task} />
          </div>
        </div>
      </div>
    </div>
  );
}
