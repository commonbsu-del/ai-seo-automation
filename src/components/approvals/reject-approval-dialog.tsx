import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RejectApprovalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReject: (reason: string, note?: string) => void;
  title: string;
}

const REJECT_REASONS = [
  'Not Relevant',
  'Incorrect Recommendation',
  'Already Fixed',
  'Low Priority',
  'Other',
];

export function RejectApprovalDialog({
  isOpen,
  onClose,
  onConfirmReject,
  title,
}: RejectApprovalDialogProps) {
  const [selectedReason, setSelectedReason] = useState(REJECT_REASONS[0]);
  const [note, setNote] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReject(selectedReason, note.trim() || undefined);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-xl border border-[#27272A] bg-[#121214] p-5 shadow-2xl animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-[#27272A]">
          <div className="flex items-center gap-2 text-rose-400">
            <AlertTriangle className="w-4 h-4" />
            <h3 id="reject-dialog-title" className="text-sm font-semibold text-white">
              Reject Recommendation
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#71717A] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 py-3 text-xs">
          <div>
            <p className="text-xs text-[#A1A1AA] mb-3">
              Why should &quot;{title}&quot; not be implemented?
            </p>

            <div className="space-y-2">
              {REJECT_REASONS.map((reason) => (
                <label
                  key={reason}
                  className="flex items-center gap-2.5 p-2 rounded-md hover:bg-[#18181B] text-[#D4D4D8] cursor-pointer"
                >
                  <input
                    type="radio"
                    name="rejectReason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="text-rose-500 focus:ring-0 bg-[#18181B] border-[#3F3F46]"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-[#D4D4D8] block mb-1">
              Additional Feedback (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Provide context for the SEO specialist team..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-[#18181B] border border-[#27272A] rounded-md p-2 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#3F3F46]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#27272A]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-[#27272A] text-[#A1A1AA] hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              className="bg-rose-600 hover:bg-rose-500 text-white font-medium"
            >
              Reject Change
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
