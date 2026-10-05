'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  getApprovalById,
  ApprovalItem,
} from '@/data/mock-approvals';
import { ApprovalReviewWorkspace } from '@/components/approvals/approval-review-workspace';

export default function ApprovalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [approval, setApproval] = React.useState<ApprovalItem | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (id) {
      const found = getApprovalById(id);
      if (found) setApproval(found);
    }
  }, [id]);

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

  const handleApprove = (approvalId: string, reviewerNote?: string) => {
    setApproval((prev) =>
      prev
        ? {
            ...prev,
            status: 'Approved',
            approvedBy: 'Akhil (Agency Admin)',
            approvedAt: 'Just now',
            editedNote: reviewerNote || prev.editedNote,
          }
        : null
    );
    showToast('Change approved for implementation');
  };

  const handleReject = (approvalId: string, reason: string, note?: string) => {
    setApproval((prev) =>
      prev
        ? {
            ...prev,
            status: 'Rejected',
            rejectedBy: 'Akhil (Agency Admin)',
            rejectedAt: 'Just now',
            rejectReason: reason,
            rejectNote: note,
          }
        : null
    );
    showToast('Recommendation rejected');
  };

  const handleSaveEdit = (
    approvalId: string,
    editedValue: string,
    note?: string,
    andApprove?: boolean
  ) => {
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
                  approvedBy: 'Akhil (Agency Admin)',
                  approvedAt: 'Just now',
                }
              : {}),
          }
        : null
    );
    showToast(andApprove ? 'Change edited & approved' : 'Draft edit saved');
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
