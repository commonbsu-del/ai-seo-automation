'use client';

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  MOCK_APPROVALS,
  ApprovalItem,
  ApprovalStatus,
} from '@/data/mock-approvals';
import { ApprovalsHeader } from './approvals-header';
import { ApprovalsSummary } from './approvals-summary';
import { ApprovalsTabs } from './approvals-tabs';
import { ApprovalsToolbar, ApprovalsFilterState } from './approvals-toolbar';
import { ApprovalsList } from './approvals-list';
import { ApprovalDetailDrawer } from './approval-detail-drawer';
import { RejectApprovalDialog } from './reject-approval-dialog';

const INITIAL_FILTERS: ApprovalsFilterState = {
  search: '',
  changeType: 'all',
  priority: 'all',
  entity: 'all',
  source: 'all',
};

import { useActiveClient } from '@/contexts/client-context';

export function ApprovalsPageContent({ initialApprovals }: { initialApprovals?: ApprovalItem[] }) {
  const searchParams = useSearchParams();
  const { activeClient } = useActiveClient();
  const clientName = activeClient?.name || 'Wexley';
  const clientId = activeClient?.id || 'wexley';

  const [approvals, setApprovals] = useState<ApprovalItem[]>(() =>
    initialApprovals !== undefined ? initialApprovals : MOCK_APPROVALS
  );

  React.useEffect(() => {
    if (initialApprovals !== undefined) {
      setApprovals(initialApprovals);
    }
  }, [initialApprovals]);
  const [activeTab, setActiveTab] = useState<ApprovalStatus>('Pending');
  const [filters, setFilters] = useState<ApprovalsFilterState>(INITIAL_FILTERS);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalItem | null>(null);
  const [rejectingApproval, setRejectingApproval] = useState<ApprovalItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const approvalIdParam = searchParams.get('id');
  React.useEffect(() => {
    if (approvalIdParam) {
      const match = approvals.find((a) => a.id === approvalIdParam);
      if (match) {
        setSelectedApproval(match);
      }
    }
  }, [approvalIdParam, approvals]);

  // KPIs
  const counts = useMemo(() => {
    return {
      pending: approvals.filter((a) => a.status === 'Pending').length,
      approved: approvals.filter((a) => a.status === 'Approved').length,
      rejected: approvals.filter((a) => a.status === 'Rejected').length,
      edited: approvals.filter((a) => a.status === 'Edited').length,
      criticalPending: approvals.filter(
        (a) => a.status === 'Pending' && a.priority === 'Critical'
      ).length,
    };
  }, [approvals]);

  // Tab Filtering & Search Filtering
  const filteredApprovals = useMemo(() => {
    return approvals.filter((item) => {
      // Must match active tab
      if (item.status !== activeTab) return false;

      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          item.title.toLowerCase().includes(q) ||
          item.entityLabel.toLowerCase().includes(q) ||
          item.recommendedValue.toLowerCase().includes(q) ||
          item.requestedBy.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Change Type
      if (filters.changeType !== 'all' && item.changeType !== filters.changeType) {
        return false;
      }

      // Priority
      if (filters.priority !== 'all' && item.priority !== filters.priority) {
        return false;
      }

      // Entity
      if (filters.entity !== 'all' && item.entityType !== filters.entity) {
        return false;
      }

      // Source
      if (filters.source !== 'all' && !item.requestedBy.toLowerCase().includes(filters.source.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [approvals, activeTab, filters]);

  // Actions
  const handleApprove = (id: string, reviewerNote?: string) => {
    setApprovals((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return {
            ...a,
            status: 'Approved',
            approvedBy: 'Akhil (Agency Admin)',
            approvedAt: 'Today, 12:45 PM',
            implementationStatus: 'Pending Implementation',
            editedNote: reviewerNote || a.editedNote,
          };
        }
        return a;
      })
    );
    setSelectedApproval(null);
    showToast('Change approved for implementation');
  };

  const handleReject = (id: string, reason: string, note?: string) => {
    setApprovals((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return {
            ...a,
            status: 'Rejected',
            rejectedBy: 'Akhil',
            rejectedAt: 'Today',
            rejectReason: reason,
            rejectNote: note,
          };
        }
        return a;
      })
    );
    setSelectedApproval(null);
    setRejectingApproval(null);
    showToast(`Recommendation rejected: ${reason}`);
  };

  const handleSaveEdit = (
    id: string,
    editedValue: string,
    note?: string,
    andApprove?: boolean
  ) => {
    setApprovals((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return {
            ...a,
            status: andApprove ? 'Approved' : 'Edited',
            editedValue,
            editedNote: note,
            approvedBy: andApprove ? 'Akhil (Agency Admin)' : a.approvedBy,
            approvedAt: andApprove ? 'Today, 12:45 PM' : a.approvedAt,
            implementationStatus: andApprove ? 'Pending Implementation' : undefined,
          };
        }
        return a;
      })
    );
    setSelectedApproval(null);
    showToast(
      andApprove
        ? 'Custom recommendation saved and approved'
        : 'Custom recommendation saved to Edited tab'
    );
  };

  const handleExport = () => {
    showToast('Exporting approval records as CSV...');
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
      <ApprovalsHeader
        clientName={clientName}
        onExport={handleExport}
      />

      {/* Compact Summary KPIs */}
      <ApprovalsSummary
        pending={counts.pending}
        approved={counts.approved}
        rejected={counts.rejected}
        edited={counts.edited}
        criticalPending={counts.criticalPending}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* Tabs */}
      <ApprovalsTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={counts}
      />

      {/* Filter Toolbar */}
      <ApprovalsToolbar
        filters={filters}
        onFilterChange={setFilters}
        onExport={handleExport}
        totalResults={filteredApprovals.length}
      />

      {/* Main List */}
      {filteredApprovals.length === 0 ? (
        <div className="rounded-lg border border-[#27272A] bg-[#121214] p-12 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center mx-auto text-[#71717A]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-white">
            No {activeTab.toLowerCase()} approvals match your criteria
          </h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            {activeTab === 'Pending'
              ? 'No proposed changes currently awaiting review. New automated recommendations will appear here.'
              : 'Try clearing filters to view all records in this tab.'}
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
      ) : (
        <ApprovalsList
          approvals={filteredApprovals}
          onSelectApproval={(item) => setSelectedApproval(item)}
          onApproveQuick={(id, e) => {
            e.stopPropagation();
            handleApprove(id);
          }}
          onRejectQuick={(item, e) => {
            e.stopPropagation();
            setRejectingApproval(item);
          }}
        />
      )}

      {/* Detail Slide-over Drawer */}
      <ApprovalDetailDrawer
        approval={selectedApproval}
        isOpen={Boolean(selectedApproval)}
        onClose={() => setSelectedApproval(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        onSaveEdit={handleSaveEdit}
      />

      {/* Quick Reject Dialog from row action */}
      {rejectingApproval && (
        <RejectApprovalDialog
          isOpen={Boolean(rejectingApproval)}
          onClose={() => setRejectingApproval(null)}
          title={rejectingApproval.title}
          onConfirmReject={(reason, note) => {
            handleReject(rejectingApproval.id, reason, note);
          }}
        />
      )}
    </div>
  );
}
