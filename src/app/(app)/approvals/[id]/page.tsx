'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useActiveClient } from '@/contexts/client-context';
import {
  getApprovalById,
  ApprovalItem,
} from '@/data/mock-approvals';
import { ApprovalReviewWorkspace } from '@/components/approvals/approval-review-workspace';

export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { activeClient } = useActiveClient();
  const id = params?.id as string;

  const [approval, setApproval] = React.useState<ApprovalItem | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [isActionPending, setIsActionPending] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;
    async function loadApproval() {
      if (!id) return;
      if (activeClient?.id) {
        try {
          const res = await fetch(`/api/seo/approvals?clientId=${encodeURIComponent(activeClient.id)}&pageSize=100`);
          if (res.ok) {
            const json = await res.json();
            if (json?.ok && Array.isArray(json.data)) {
              const match = json.data.find((a: ApprovalItem) => a.id === id);
              if (match && isMounted) {
                setApproval(match);
                return;
              }
            }
          }
          if (isMounted) {
            setApproval(null);
            return;
          }
        } catch (err) {
          console.error('Failed to load approval from DB:', err);
          if (isMounted) {
            setApproval(null);
            return;
          }
        }
      } else {
        const found = getApprovalById(id);
        if (found && isMounted) setApproval(found);
      }
    }
    loadApproval();
    return () => {
      isMounted = false;
    };
  }, [id, activeClient?.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  if (!approval) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Approval Item Not Found</h2>
        <p className="text-xs text-[#A1A1AA]">
          The requested approval ID &quot;{id}&quot; does not exist or has been removed.
        </p>
        <Link href="/approvals">
          <Button variant="outline" size="sm" className="border-[#27272A] text-white">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span>Back to Approvals</span>
          </Button>
        </Link>
      </div>
    );
  }

  const handleApprove = async (approvalId: string, reviewerNote?: string) => {
    if (isActionPending || !activeClient?.id) return;
    setIsActionPending(true);

    try {
      const res = await fetch('/api/seo/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          client_id: activeClient.id,
          approval_id: approvalId,
          notes: reviewerNote,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || 'Failed to approve record.');
      }

      setApproval((prev) =>
        prev
          ? {
              ...prev,
              status: 'Approved',
              approvedBy: 'Authorized Reviewer',
              approvedAt: 'Just now',
              editedNote: reviewerNote || prev.editedNote,
            }
          : null
      );
      showToast('Change approved (implementation scheduled for later phase)');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Approval failed.';
      showToast(`Error: ${msg}`);
    } finally {
      setIsActionPending(false);
    }
  };

  const handleReject = async (approvalId: string, reason: string, note?: string) => {
    if (isActionPending || !activeClient?.id) return;
    setIsActionPending(true);

    try {
      const res = await fetch('/api/seo/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          client_id: activeClient.id,
          approval_id: approvalId,
          reason,
          notes: note,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || 'Failed to reject record.');
      }

      setApproval((prev) =>
        prev
          ? {
              ...prev,
              status: 'Rejected',
              rejectedBy: 'Authorized Reviewer',
              rejectedAt: 'Just now',
              rejectReason: reason,
              rejectNote: note,
            }
          : null
      );
      showToast('Recommendation rejected');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Rejection failed.';
      showToast(`Error: ${msg}`);
    } finally {
      setIsActionPending(false);
    }
  };

  const handleSaveEdit = async (
    approvalId: string,
    editedValue: string,
    note?: string,
    andApprove?: boolean
  ) => {
    if (isActionPending || !activeClient?.id) return;
    setIsActionPending(true);

    try {
      const res = await fetch('/api/seo/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          client_id: activeClient.id,
          approval_id: approvalId,
          edited_value: editedValue,
          notes: note,
          and_approve: andApprove,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || 'Failed to edit record.');
      }

      setApproval((prev) =>
        prev
          ? {
              ...prev,
              recommendedValue: editedValue,
              editedValue,
              editedNote: note,
              status: andApprove ? 'Approved' : 'Edited',
              ...(andApprove
                ? {
                    approvedBy: 'Authorized Reviewer',
                    approvedAt: 'Just now',
                  }
                : {}),
            }
          : null
      );
      showToast(andApprove ? 'Change edited & approved' : 'Draft edit saved');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      showToast(`Error: ${msg}`);
    } finally {
      setIsActionPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#EDEDED] py-6 px-4 sm:px-6 lg:px-8 flex justify-center">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-6 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#18181B] border border-blue-500/40 text-xs text-white shadow-xl shadow-black/60 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="w-full max-w-[1180px] h-[92vh] max-h-[920px]">
        <ApprovalReviewWorkspace
          approval={approval}
          isOpen={true}
          onClose={() => router.push('/approvals')}
          onApprove={handleApprove}
          onReject={handleReject}
          onSaveEdit={handleSaveEdit}
          isOverlay={false}
        />
      </div>
    </div>
  );
}
