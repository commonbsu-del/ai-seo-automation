'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Check,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ApprovalItem,
} from '@/data/mock-approvals';

export interface ApprovalReviewWorkspaceProps {
  approval: ApprovalItem | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string, reviewerNote?: string) => void;
  onReject: (id: string, reason: string, note?: string) => void;
  onSaveEdit: (id: string, editedValue: string, note?: string, andApprove?: boolean) => void;
  isOverlay?: boolean;
}

const REJECT_REASONS = [
  'Not relevant',
  'Incorrect',
  'Already fixed',
  'Needs more evidence',
  'Low priority',
  'Other',
];

export function ApprovalReviewWorkspace({
  approval,
  isOpen,
  onClose,
  onApprove,
  onReject,
  onSaveEdit,
  isOverlay = true,
}: ApprovalReviewWorkspaceProps) {
  const [prevApprovalId, setPrevApprovalId] = useState<string | null>(approval?.id || null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedValue, setEditedValue] = useState(approval?.editedValue || approval?.recommendedValue || '');
  const [reviewerNote, setReviewerNote] = useState(approval?.editedNote || '');
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [selectedRejectReason, setSelectedRejectReason] = useState(REJECT_REASONS[0]);
  const [rejectFeedbackNote, setRejectFeedbackNote] = useState('');
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [copied, setCopied] = useState(false);

  if (approval && approval.id !== prevApprovalId) {
    setPrevApprovalId(approval.id);
    setEditedValue(approval.editedValue || approval.recommendedValue || '');
    setReviewerNote(approval.editedNote || '');
    setIsEditing(false);
    setIsRejectOpen(false);
    setShowApproveConfirm(false);
  }

  if (!isOpen || !approval) return null;

  const handleCopyRecommended = () => {
    navigator.clipboard.writeText(approval.recommendedValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmApprove = () => {
    setShowApproveConfirm(false);
    onApprove(approval.id, reviewerNote.trim() || undefined);
  };

  const handleConfirmReject = () => {
    setIsRejectOpen(false);
    onReject(
      approval.id,
      selectedRejectReason,
      rejectFeedbackNote.trim() || reviewerNote.trim() || undefined
    );
  };

  const handleSaveInlineEdit = (andApprove: boolean = false) => {
    if (!editedValue.trim()) return;
    setIsEditing(false);
    onSaveEdit(approval.id, editedValue.trim(), reviewerNote.trim() || undefined, andApprove);
  };

  const isLongContent =
    approval.currentValue.length > 180 ||
    approval.recommendedValue.length > 180 ||
    approval.changeType === 'Product Content' ||
    approval.changeType === 'Collection Content' ||
    approval.changeType === 'Schema';

  // Render Diff for BEFORE
  const renderBeforeDiff = () => {
    if (approval.diffHighlight?.currentHighlight) {
      const parts = approval.currentValue.split(approval.diffHighlight.currentHighlight);
      return (
        <span>
          {parts[0]}
          <span className="text-rose-400 line-through decoration-rose-500/70 decoration-2">
            {approval.diffHighlight.currentHighlight}
          </span>
          {parts.slice(1).join(approval.diffHighlight.currentHighlight)}
        </span>
      );
    }
    return <span>{approval.currentValue}</span>;
  };

  // Render Diff for AFTER
  const renderAfterDiff = () => {
    const valueToDisplay = approval.editedValue || approval.recommendedValue;
    if (approval.diffHighlight?.recommendedHighlight && !approval.editedValue) {
      const parts = valueToDisplay.split(approval.diffHighlight.recommendedHighlight);
      return (
        <span>
          {parts[0]}
          <span className="text-emerald-300 underline decoration-emerald-500/70 decoration-2 bg-emerald-500/10 px-1 py-0.5 rounded">
            {approval.diffHighlight.recommendedHighlight}
          </span>
          {parts.slice(1).join(approval.diffHighlight.recommendedHighlight)}
        </span>
      );
    }
    return <span>{valueToDisplay}</span>;
  };

  const content = (
    <div className="relative h-full w-full max-w-[1180px] bg-[#121214] border border-[#27272A] rounded-none md:rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#EDEDED]">
      {/* ============================================================== */}
      {/* 1. HEADER                                                      */}
      {/* ============================================================== */}
      <header className="shrink-0 px-6 sm:px-10 py-5 border-b border-[#27272A] bg-[#121214] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-colors cursor-pointer mb-1 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to approvals</span>
          </button>

          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
            {approval.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
            <span className="text-white font-medium">{approval.entityLabel}</span>
            <span>·</span>
            <span className="text-[#D4D4D8]">{approval.changeType}</span>
            <span>·</span>
            <span className="text-[#71717A]">
              Requested {approval.requestedAt.toLowerCase()} by {approval.requestedBy}
            </span>
          </div>
        </div>

        {/* Status & Priority Indicator */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 pt-1">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded text-xs font-medium border ${
                approval.status === 'Pending'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  : approval.status === 'Approved'
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                  : approval.status === 'Rejected'
                  ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                  : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
              }`}
            >
              {approval.status}
            </span>

            <span className="text-xs text-[#A1A1AA] font-medium">
              {approval.priority} priority
            </span>

            {isOverlay && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close review"
                className="p-1 rounded-md text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors cursor-pointer ml-1"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 2. SCROLLABLE REVIEW CONTENT (Single unified workspace)        */}
      {/* ============================================================== */}
      <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-7 space-y-9">
        {/* ============================================================ */}
        {/* HERO CHANGE REVIEW (WHAT IS CHANGING: BEFORE → AFTER)       */}
        {/* ============================================================ */}
        <section aria-labelledby="section-change">
          <div className="flex items-center justify-between pb-3">
            <h2
              id="section-change"
              className="text-xs font-semibold uppercase tracking-wider text-[#71717A]"
            >
              Proposed Change
            </h2>

            <button
              type="button"
              onClick={handleCopyRecommended}
              className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied recommendation</span>
                </>
              ) : (
                <span>Copy proposed text</span>
              )}
            </button>
          </div>

          {/* Integrated Comparison Surface (1 integrated layout, 70% fewer borders) */}
          <div className="bg-[#18181B]/40 rounded-xl p-5 sm:p-6 border border-[#27272A]/70">
            {isLongContent ? (
              /* Long Content: Stacked Vertically */
              <div className="space-y-6">
                {/* BEFORE */}
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-semibold">
                    Current live value
                  </div>
                  <div className="text-base sm:text-lg font-medium text-[#D4D4D8] leading-relaxed break-words font-sans">
                    {renderBeforeDiff()}
                  </div>
                </div>

                <div className="flex items-center justify-center py-1 text-[#71717A]">
                  <ArrowDown className="w-4 h-4" />
                </div>

                {/* AFTER */}
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-blue-400/90 font-semibold flex items-center justify-between">
                    <span>Proposed recommendation</span>
                    {approval.editedValue && (
                      <span className="text-[10px] text-blue-400 font-normal">
                        (Customized by reviewer)
                      </span>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-3 pt-1">
                      <textarea
                        rows={6}
                        value={editedValue}
                        onChange={(e) => setEditedValue(e.target.value)}
                        className="w-full bg-[#121214] border border-blue-500/60 rounded-lg p-3.5 text-base sm:text-lg font-medium text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans leading-relaxed"
                        autoFocus
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleSaveInlineEdit(false)}
                          className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3.5 py-1.5 font-medium cursor-pointer"
                        >
                          Save Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditedValue(approval.editedValue || approval.recommendedValue);
                            setIsEditing(false);
                          }}
                          className="border-[#27272A] text-[#A1A1AA] hover:text-white text-xs px-3 py-1.5 cursor-pointer"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-base sm:text-lg font-semibold text-white leading-relaxed break-words font-sans">
                      {renderAfterDiff()}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Short Content: Desktop Side-by-Side with Transition */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* BEFORE (5 cols) */}
                <div className="lg:col-span-5 space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-semibold">
                    Current live value
                  </div>
                  <div className="text-lg sm:text-xl font-medium text-[#D4D4D8] leading-relaxed break-words font-sans">
                    {renderBeforeDiff()}
                  </div>
                </div>

                {/* ARROW (2 cols) */}
                <div className="hidden lg:flex lg:col-span-2 items-center justify-center text-[#71717A]">
                  <div className="w-8 h-8 rounded-full bg-[#121214] border border-[#27272A] flex items-center justify-center text-[#A1A1AA]">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* AFTER (5 cols) */}
                <div className="lg:col-span-5 space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-blue-400/90 font-semibold flex items-center justify-between">
                    <span>Proposed recommendation</span>
                    {approval.editedValue && (
                      <span className="text-[10px] text-blue-400 font-normal">
                        (Customized)
                      </span>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-3 pt-1">
                      <textarea
                        rows={3}
                        value={editedValue}
                        onChange={(e) => setEditedValue(e.target.value)}
                        className="w-full bg-[#121214] border border-blue-500/60 rounded-lg p-3 text-lg sm:text-xl font-semibold text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans leading-relaxed"
                        autoFocus
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleSaveInlineEdit(false)}
                          className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3.5 py-1.5 font-medium cursor-pointer"
                        >
                          Save Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditedValue(approval.editedValue || approval.recommendedValue);
                            setIsEditing(false);
                          }}
                          className="border-[#27272A] text-[#A1A1AA] hover:text-white text-xs px-3 py-1.5 cursor-pointer"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-lg sm:text-xl font-semibold text-white leading-relaxed break-words font-sans">
                      {renderAfterDiff()}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* WHY THIS CHANGE + SUPPORTING SIGNALS (SIDE BY SIDE 60/40)    */}
        {/* ============================================================ */}
        <section
          aria-label="Rationale and Signals"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-6 border-t border-[#27272A]/50"
        >
          {/* LEFT COLUMN: Why this change? (60% ~ 7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Why this change?
            </h2>
            <p className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed font-sans">
              {approval.whyThisChange}
            </p>
            <div className="text-xs text-[#71717A] pt-2 leading-relaxed">
              Approved optimizations are queued for release during the upcoming site update cycle.
            </div>
          </div>

          {/* RIGHT COLUMN: Supporting signals (40% ~ 5 cols) (No cards, simple text rows) */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Supporting Signals
            </h2>

            <div className="divide-y divide-[#27272A]/60 space-y-3 text-xs">
              {approval.evidence.map((ev, i) => (
                <div key={i} className={i === 0 ? '' : 'pt-3'}>
                  <div className="text-[11px] text-[#71717A] uppercase tracking-wider font-medium">
                    {ev.label}
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {ev.value}
                  </div>
                </div>
              ))}

              <div className="pt-3">
                <div className="text-[11px] text-[#71717A] uppercase tracking-wider font-medium">
                  Source
                </div>
                <div className="text-sm font-medium text-white mt-0.5 flex items-center justify-between">
                  <span>{approval.requestedBy}</span>
                  <span className="text-[11px] text-[#71717A] font-normal">{approval.requestedAt}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* AFFECTED ENTITY (Single clean row, no card, no extra panel)  */}
        {/* ============================================================ */}
        <section
          aria-labelledby="section-entity"
          className="pt-6 border-t border-[#27272A]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-[#71717A] font-semibold">
              Affected {approval.entityType.toLowerCase()}
            </div>
            <div className="text-base font-semibold text-white truncate">
              {approval.entityLabel}
            </div>
            {approval.entityUrl && (
              <div className="text-xs text-[#A1A1AA] font-mono truncate">
                {approval.entityUrl}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0 pt-1 sm:pt-0">
            {approval.entityUrl && (
              <Link
                href={approval.entityUrl}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 hover:underline transition-colors"
              >
                <span>Open {approval.entityType.toLowerCase()}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}

            {approval.relatedTaskId && (
              <Link
                href={`/tasks/${approval.relatedTaskId}`}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1AA] hover:text-white transition-colors"
              >
                <span>Task: {approval.relatedTaskId}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* REVIEWER NOTE (Lightweight optional field, no giant card)   */}
        {/* ============================================================ */}
        {approval.status !== 'Approved' && approval.status !== 'Rejected' && (
          <section aria-labelledby="section-note" className="pt-6 border-t border-[#27272A]/50">
            <label
              id="section-note"
              htmlFor="reviewer-note-input"
              className="text-xs font-semibold uppercase tracking-wider text-[#71717A] block mb-2"
            >
              Reviewer note
            </label>
            <input
              id="reviewer-note-input"
              type="text"
              value={reviewerNote}
              onChange={(e) => setReviewerNote(e.target.value)}
              placeholder="Add an optional note before approving or editing..."
              className="w-full bg-[#18181B] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-blue-500 transition-colors"
            />
          </section>
        )}
      </div>

      {/* ============================================================== */}
      {/* 3. STICKY DECISION BAR                                         */}
      {/* Reject      Edit Recommendation      Approve Change (Blue)     */}
      {/* ============================================================== */}
      <footer className="sticky bottom-0 z-20 shrink-0 border-t border-[#27272A] bg-[#121214]/95 backdrop-blur-md px-6 sm:px-10 py-4 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* State: Approved */}
        {approval.status === 'Approved' ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-emerald-400">
                  Approved for implementation
                </span>
                <span className="text-[#A1A1AA] ml-2">
                  · Approved by {approval.approvedBy || 'Akhil'} ({approval.approvedAt || 'Today'})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-amber-300 font-medium px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/20">
                Implementation: Pending
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="border-[#27272A] text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                Close
              </Button>
            </div>
          </div>
        ) : approval.status === 'Rejected' ? (
          /* State: Rejected */
          <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
            <div className="flex items-center gap-2 text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <div>
                <span className="font-semibold text-rose-400">Recommendation rejected</span>
                <span className="text-[#A1A1AA] ml-2">
                  · Reason: {approval.rejectReason || 'Low relevance'}
                </span>
                {approval.rejectNote && (
                  <span className="text-[#71717A] ml-2 italic">
                    &quot;{approval.rejectNote}&quot;
                  </span>
                )}
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-[#27272A] text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              Close
            </Button>
          </div>
        ) : (
          /* State: Pending / Edited */
          <>
            <div className="text-xs text-[#71717A] min-w-0 truncate">
              {reviewerNote.trim() ? (
                <span className="text-[#A1A1AA]">Note attached: &quot;{reviewerNote}&quot;</span>
              ) : (
                <span>Review proposed recommendation carefully before approving</span>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 shrink-0">
              {/* Reject: Ghost/Text Destructive */}
              <button
                type="button"
                onClick={() => setIsRejectOpen(true)}
                className="text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Reject
              </button>

              {/* Edit Recommendation: Neutral Outline */}
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`border border-[#27272A] px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isEditing
                    ? 'bg-[#27272A] text-white'
                    : 'bg-transparent text-[#D4D4D8] hover:text-white hover:bg-[#18181B]'
                }`}
              >
                {isEditing ? 'Cancel Edit' : 'Edit Recommendation'}
              </button>

              {/* Approve Change: PRIMARY BLUE */}
              <button
                type="button"
                onClick={() => setShowApproveConfirm(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-2 rounded-lg text-xs shadow-md shadow-blue-950/50 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve Change</span>
              </button>
            </div>
          </>
        )}
      </footer>

      {/* ============================================================== */}
      {/* CONFIRMATION DIALOG: APPROVE CHANGE (Rule 21)                  */}
      {/* ============================================================== */}
      {showApproveConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in"
        >
          <div className="relative w-full max-w-sm rounded-xl border border-[#27272A] bg-[#121214] p-5 shadow-2xl space-y-3.5 animate-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Approve this recommendation?</h3>
              <p className="text-xs text-[#A1A1AA] mt-1.5 leading-relaxed">
                This only approves the change for implementation. It will not modify the live website yet.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#27272A]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowApproveConfirm(false)}
                className="border-[#27272A] text-[#A1A1AA] hover:text-white text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmApprove}
                className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs cursor-pointer"
              >
                Approve
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* DIALOG: REJECT (Rule 23)                                       */}
      {/* ============================================================== */}
      {isRejectOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in"
        >
          <div className="relative w-full max-w-md rounded-xl border border-[#27272A] bg-[#121214] p-5 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">Reject Recommendation</h3>
                <p className="text-xs text-[#71717A] mt-0.5 truncate max-w-[320px]">
                  {approval.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRejectOpen(false)}
                className="p-1 rounded text-[#71717A] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-xs text-[#D4D4D8] block mb-1.5 font-medium">
                  Reason for rejection <span className="text-rose-400">*</span>
                </label>
                <select
                  value={selectedRejectReason}
                  onChange={(e) => setSelectedRejectReason(e.target.value)}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {REJECT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[#D4D4D8] block mb-1.5 font-medium">
                  Feedback Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={rejectFeedbackNote}
                  onChange={(e) => setRejectFeedbackNote(e.target.value)}
                  placeholder="Explain why this change is rejected or what should be adjusted..."
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-lg p-2.5 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#27272A]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRejectOpen(false)}
                className="border-[#27272A] text-[#A1A1AA] hover:text-white text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmReject}
                className="bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs cursor-pointer"
              >
                Reject Recommendation
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!isOverlay) {
    return content;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 lg:p-8 animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Main Review Workspace Panel */}
      <div className="relative z-10 w-full max-w-[1180px] h-full md:h-[92vh] max-h-[920px] flex">
        {content}
      </div>
    </div>
  );
}
