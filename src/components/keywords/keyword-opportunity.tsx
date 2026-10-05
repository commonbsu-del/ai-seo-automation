"use client";

import * as React from "react";
import { Sparkles, CheckCircle2, Bot, ListTodo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import type { KeywordItem } from "@/data/mock-keywords";

export interface KeywordOpportunityProps {
  keyword: KeywordItem;
  onAskManager?: (keyword: string) => void;
  onViewCluster?: (cluster: string) => void;
}

export function KeywordOpportunity({
  keyword,
  onAskManager,
}: KeywordOpportunityProps) {
  const { showToast } = useToast();
  const [taskCreated, setTaskCreated] = React.useState(false);

  const getOpportunityBadge = (opp: KeywordItem["opportunity"]) => {
    switch (opp) {
      case "high":
        return <Badge variant="success" className="font-semibold uppercase tracking-wider text-[10px]">High Opportunity</Badge>;
      case "medium":
        return <Badge variant="warning" className="font-semibold uppercase tracking-wider text-[10px]">Medium Opportunity</Badge>;
      case "low":
        return <Badge variant="neutral" className="font-semibold uppercase tracking-wider text-[10px]">Low Priority</Badge>;
      default:
        return <Badge variant="neutral" className="text-[10px]">No Opportunity</Badge>;
    }
  };

  const handleCreateTask = () => {
    setTaskCreated(true);
    showToast({
      title: "Task Queued",
      description: `Created optimization task: "${keyword.recommendedAction.title}"`,
      type: "success",
    });
  };

  return (
    <div className="space-y-4">
      {/* Opportunity Analysis Box */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Opportunity Intelligence
            </h4>
          </div>
          {getOpportunityBadge(keyword.opportunity)}
        </div>

        <p className="mt-2.5 text-xs text-slate-600 leading-relaxed dark:text-slate-300">
          {keyword.opportunitySummary}
        </p>

        <div className="mt-3 rounded-md bg-slate-50 p-2.5 text-[11px] text-slate-600 dark:bg-slate-800/40 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
          <strong className="text-slate-800 dark:text-slate-200">Potential Target: </strong>
          {keyword.currentPosition
            ? `Advance existing page from #${keyword.currentPosition} toward Top 3 positions to capture high commercial intent.`
            : `Establish dedicated target URL to capture unserved search volume (${keyword.searchVolume ? `${keyword.searchVolume.toLocaleString()} monthly searches` : "untracked"}).`}
        </div>
      </div>

      {/* Recommended Action Plan */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 pb-2">
          <ListTodo className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Recommended Action
          </h4>
        </div>

        <h5 className="text-xs font-medium text-slate-900 dark:text-slate-100">
          {keyword.recommendedAction.title}
        </h5>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed dark:text-slate-400">
          {keyword.recommendedAction.description}
        </p>

        {/* Focus areas */}
        <div className="mt-3 space-y-1.5">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Focus Areas:
          </span>
          <ul className="space-y-1">
            {keyword.recommendedAction.focusAreas.map((area, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            size="sm"
            variant="primary"
            onClick={handleCreateTask}
            disabled={taskCreated}
            leftIcon={<ListTodo className="h-3.5 w-3.5" />}
          >
            {taskCreated ? "Task Queued" : "Create Task"}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => onAskManager?.(keyword.keyword)}
            leftIcon={<Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
          >
            Ask SEO Manager
          </Button>
        </div>
      </div>
    </div>
  );
}
