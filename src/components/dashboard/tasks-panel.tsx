"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DashboardTasksData } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export interface TasksPanelProps {
  data: DashboardTasksData;
  className?: string;
}

export const TasksPanel: React.FC<TasksPanelProps> = ({ data, className }) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Progress":
        return <Badge variant="info" className="text-[10px]">In Progress</Badge>;
      case "Pending":
        return <Badge variant="neutral" className="text-[10px]">Pending</Badge>;
      case "Overdue":
        return <Badge variant="danger" className="text-[10px]">Overdue</Badge>;
      case "Completed":
        return <Badge variant="success" className="text-[10px]">Completed</Badge>;
      default:
        return <Badge variant="neutral" className="text-[10px]">{status}</Badge>;
    }
  };

  return (
    <Card className={cn("w-full flex flex-col justify-between", className)}>
      <CardHeader className="flex flex-row items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              SEO Tasks & Action Queue
            </CardTitle>
            <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {data.pending + data.inProgress + data.overdue} Actionable
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            Pending optimization actions, content updates, and technical SEO tickets.
          </CardDescription>
        </div>

        <Link href="/tasks">
          <Button variant="outline" size="sm" className="h-7 text-xs" rightIcon={<ArrowRight className="h-3 w-3" />}>
            View Tasks
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Task Counters Row */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Pending</span>
            <p className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200 mt-0.5">
              {data.pending}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
            <span className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold uppercase">
              In Progress
            </span>
            <p className="font-mono font-bold text-sm text-blue-700 dark:text-blue-300 mt-0.5">
              {data.inProgress}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
            <span className="text-[10px] text-red-700 dark:text-red-400 font-semibold uppercase">
              Overdue
            </span>
            <p className="font-mono font-bold text-sm text-red-700 dark:text-red-300 mt-0.5">
              {data.overdue}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold uppercase">
              Completed
            </span>
            <p className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-300 mt-0.5">
              {data.completed}
            </p>
          </div>
        </div>

        {/* Task Items List */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          {data.tasks.map((task) => (
            <div
              key={task.id}
              className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={task.priority === "HIGH" ? "danger" : "warning"}
                    className="text-[9px] px-1.5 py-0"
                  >
                    {task.priority}
                  </Badge>
                  <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                    {task.title}
                  </h4>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="h-3 w-3" />
                    <span>Due: {task.dueDate}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {getStatusBadge(task.status)}
                <Link href="/tasks">
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px]">
                    Open
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
