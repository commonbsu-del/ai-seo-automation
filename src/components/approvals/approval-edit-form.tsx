import React, { useState } from 'react';
import { Edit3, Check, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApprovalItem } from '@/data/mock-approvals';

interface ApprovalEditFormProps {
  approval: ApprovalItem;
  onCancel: () => void;
  onSave: (editedValue: string, note?: string, andApprove?: boolean) => void;
}

export function ApprovalEditForm({ approval, onCancel, onSave }: ApprovalEditFormProps) {
  const [editedValue, setEditedValue] = useState(
    approval.editedValue || approval.recommendedValue
  );
  const [note, setNote] = useState(approval.editedNote || '');

  const handleSubmit = (andApprove: boolean) => {
    if (!editedValue.trim()) return;
    onSave(editedValue.trim(), note.trim() || undefined, andApprove);
  };

  return (
    <div className="rounded-lg border border-blue-500/30 bg-[#18181B] p-4 space-y-3.5 animate-in fade-in">
      <div className="flex items-center gap-2 pb-2 border-b border-[#27272A]">
        <Edit3 className="w-4 h-4 text-blue-400" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
          Edit Recommended Value
        </h4>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label className="text-xs text-[#D4D4D8] block mb-1 font-medium">
            Custom Value <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={3}
            value={editedValue}
            onChange={(e) => setEditedValue(e.target.value)}
            className="w-full bg-[#121214] border border-[#27272A] rounded-md p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-sans"
          />
        </div>

        <div>
          <label className="text-xs text-[#D4D4D8] block mb-1 font-medium">
            Reason for Customization (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Adjusted to match brand voice guidelines"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-[#121214] border border-[#27272A] rounded-md px-2.5 py-1.5 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#27272A]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="border-[#27272A] text-[#A1A1AA] hover:text-white"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleSubmit(false)}
            className="border-[#27272A] text-[#D4D4D8] hover:bg-[#27272A] hover:text-white"
          >
            <Save className="w-3 h-3" />
            <span>Save Draft</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => handleSubmit(true)}
            className="font-medium bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save & Approve</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
