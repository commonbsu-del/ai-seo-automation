import React from 'react';
import { Download, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ApprovalsHeaderProps {
  clientName?: string;
  onExport?: () => void;
}

export function ApprovalsHeader({ clientName = 'Wexley', onExport }: ApprovalsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold tracking-tight text-white">Approvals</h1>
          <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {clientName}
          </span>
        </div>
        <p className="text-xs text-[#A1A1AA] mt-1">
          Review and approve proposed SEO changes for {clientName}.
        </p>
        <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] mt-1.5">
          <Clock className="w-3 h-3 text-[#71717A]" />
          <span>Last updated: Today, 12:15 PM</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            className="gap-1.5 text-xs h-8 border-[#27272A] bg-[#121214] text-[#D4D4D8] hover:bg-[#18181B] hover:text-white"
          >
            <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Export</span>
          </Button>
        )}
      </div>
    </div>
  );
}
