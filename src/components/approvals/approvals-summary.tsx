import React from 'react';
import { ApprovalStatus } from '@/data/mock-approvals';

export type ApprovalSummaryKey = ApprovalStatus | 'critical_pending';

interface ApprovalsSummaryProps {
  pending: number;
  approved: number;
  rejected: number;
  edited: number;
  criticalPending: number;
  activeTab: ApprovalStatus;
  onSelectTab: (tab: ApprovalStatus) => void;
}

export function ApprovalsSummary({
  pending,
  approved,
  rejected,
  edited,
  criticalPending,
  activeTab,
  onSelectTab,
}: ApprovalsSummaryProps) {
  const cards: {
    key: ApprovalStatus;
    label: string;
    value: number;
    colorClass: string;
    subtext?: string;
  }[] = [
    {
      key: 'Pending',
      label: 'Pending Review',
      value: pending,
      colorClass: 'text-amber-400',
      subtext: `${criticalPending} critical`,
    },
    {
      key: 'Approved',
      label: 'Approved',
      value: approved,
      colorClass: 'text-emerald-400',
      subtext: 'Pending implementation',
    },
    {
      key: 'Rejected',
      label: 'Rejected',
      value: rejected,
      colorClass: 'text-rose-400',
      subtext: 'Dismissed recommendations',
    },
    {
      key: 'Edited',
      label: 'Edited by Team',
      value: edited,
      colorClass: 'text-blue-400',
      subtext: 'Customized recommendations',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
      {cards.map((card) => {
        const isActive = activeTab === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectTab(card.key)}
            className={`flex flex-col text-left p-3 rounded-lg border bg-[#121214] transition-all cursor-pointer ${
              isActive
                ? 'border-emerald-500/60 ring-1 ring-emerald-500/30'
                : 'border-[#27272A] hover:border-zinc-500'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                {card.label}
              </span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <span className={`text-xl font-bold font-mono ${card.colorClass}`}>
                {card.value}
              </span>
              {card.subtext && (
                <span className="text-[10px] text-[#71717A] truncate ml-2">
                  {card.subtext}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
