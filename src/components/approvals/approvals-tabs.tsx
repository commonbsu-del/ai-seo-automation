import React from 'react';
import { Clock, CheckCircle2, XCircle, Edit3 } from 'lucide-react';
import { ApprovalStatus } from '@/data/mock-approvals';

interface ApprovalsTabsProps {
  activeTab: ApprovalStatus;
  onTabChange: (tab: ApprovalStatus) => void;
  counts: {
    pending: number;
    approved: number;
    rejected: number;
    edited: number;
  };
}

export function ApprovalsTabs({ activeTab, onTabChange, counts }: ApprovalsTabsProps) {
  const tabs: {
    key: ApprovalStatus;
    label: string;
    icon: React.ReactNode;
    count: number;
  }[] = [
    {
      key: 'Pending',
      label: 'Pending',
      icon: <Clock className="w-3.5 h-3.5" />,
      count: counts.pending,
    },
    {
      key: 'Approved',
      label: 'Approved',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      count: counts.approved,
    },
    {
      key: 'Rejected',
      label: 'Rejected',
      icon: <XCircle className="w-3.5 h-3.5" />,
      count: counts.rejected,
    },
    {
      key: 'Edited',
      label: 'Edited',
      icon: <Edit3 className="w-3.5 h-3.5" />,
      count: counts.edited,
    },
  ];

  return (
    <div className="flex items-center gap-1 border-b border-[#27272A] pb-px">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium border-b-2 transition-all cursor-pointer ${
              isActive
                ? 'border-emerald-400 text-white font-semibold'
                : 'border-transparent text-[#71717A] hover:text-[#D4D4D8] hover:border-[#3F3F46]'
            }`}
          >
            <span className={isActive ? 'text-emerald-400' : 'text-[#71717A]'}>
              {tab.icon}
            </span>
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                isActive
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-[#18181B] text-[#71717A] border border-[#27272A]'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
