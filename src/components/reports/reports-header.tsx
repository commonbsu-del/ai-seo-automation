'use client';

import * as React from 'react';
import { Download, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReportsHeaderProps {
  clientName: string;
  latestReport: string;
  onGenerate: () => void;
  onExportList?: () => void;
}

export function ReportsHeader({
  clientName,
  latestReport,
  onGenerate,
  onExportList,
}: ReportsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Reports
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Create, review and share SEO performance reports for {clientName}.
        </p>
        {latestReport && latestReport !== 'None' && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Latest report · {latestReport}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Button
          variant="outline"
          size="sm"
          onClick={onExportList}
          leftIcon={<Download className="h-3.5 w-3.5" />}
          className="h-8 text-xs font-medium cursor-pointer"
        >
          Export
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={onGenerate}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          className="h-8 text-xs font-medium cursor-pointer"
        >
          Generate Report
        </Button>
      </div>
    </div>
  );
}
