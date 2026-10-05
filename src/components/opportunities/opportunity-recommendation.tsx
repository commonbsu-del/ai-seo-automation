'use client';

import * as React from 'react';
import { Lightbulb, CheckCircle2, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { OpportunityDetailData } from '@/data/mock-opportunities';

export interface OpportunityRecommendationProps {
  recommendation: OpportunityDetailData['recommendation'];
  onOpenCreateTask?: () => void;
  onCreateTask?: () => void;
}

export function OpportunityRecommendation({
  recommendation,
  onOpenCreateTask,
  onCreateTask,
}: OpportunityRecommendationProps) {
  const triggerCreateTask = onOpenCreateTask || onCreateTask;
  return (
    <div className="rounded-lg border border-blue-500/30 bg-blue-50/20 p-4 dark:border-blue-500/20 dark:bg-blue-950/20 space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500/10 text-blue-500">
            <Lightbulb className="h-3.5 w-3.5" />
          </div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            Recommended Action Plan
          </h3>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={triggerCreateTask}
          className="gap-1.5 text-xs h-7 cursor-pointer font-medium"
        >
          <ListTodo className="h-3 w-3" />
          <span>Create Task</span>
        </Button>
      </div>

      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
        {recommendation.summary}
      </p>

      <div className="space-y-1.5 pt-1 border-t border-blue-500/15">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
          Optimization Focus Checklist:
        </span>
        <ul className="space-y-1.5">
          {recommendation.focusPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
