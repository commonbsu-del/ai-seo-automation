'use client';

import * as React from 'react';
import { Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export interface ProductsHeaderProps {
  clientName?: string;
  lastAudit?: string;
  onOpenAudit: () => void;
}

export function ProductsHeader({
  clientName = 'Wexley',
  lastAudit = 'Today, 10:30 AM',
  onOpenAudit,
}: ProductsHeaderProps) {
  const { showToast } = useToast();

  const handleExport = () => {
    showToast({
      title: 'Export Queued',
      description: 'Generating complete Product SEO audit report CSV...',
      type: 'info',
    });
  };

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800/80">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Products
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          <span>
            Monitor product SEO health, visibility and optimization issues for{' '}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              {clientName}
            </strong>
            .
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
          <span className="text-slate-500 dark:text-slate-400">
            Last audit: <span className="font-medium text-slate-700 dark:text-slate-300">{lastAudit}</span>
          </span>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="gap-1.5 text-xs h-8 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </Button>

        <Button
          variant="primary"
          size="sm"
          onClick={onOpenAudit}
          className="gap-1.5 text-xs h-8 cursor-pointer font-medium"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Run Product Audit</span>
        </Button>
      </div>
    </div>
  );
}
