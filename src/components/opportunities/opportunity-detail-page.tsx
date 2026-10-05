'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { OpportunityDetailData, OpportunityStatus } from '@/data/mock-opportunities';
import { OpportunityDetailHeader } from './opportunity-detail-header';
import { OpportunityOverview } from './opportunity-overview';
import { OpportunityMetrics } from './opportunity-metrics';
import { OpportunityEvidence } from './opportunity-evidence';
import { OpportunityRecommendation } from './opportunity-recommendation';
import { RelatedKeywords } from './related-keywords';
import { RelatedFindings } from './related-findings';
import { OpportunitySidePanel } from './opportunity-side-panel';
import { OpportunityCreateTaskSheet } from './opportunity-create-task-sheet';

interface OpportunityDetailPageProps {
  initialData: OpportunityDetailData;
}

export function OpportunityDetailPage({ initialData }: OpportunityDetailPageProps) {
  const [data, setData] = useState<OpportunityDetailData>(initialData);
  const [isTaskSheetOpen, setIsTaskSheetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleStatusChange = (newStatus: OpportunityStatus) => {
    setData((prev) => ({
      ...prev,
      opportunity: {
        ...prev.opportunity,
        status: newStatus,
        updatedAt: 'Just now',
        ...(newStatus === 'Completed' ? { completedAt: 'Today, 12:15 PM' } : {}),
        ...(newStatus === 'Dismissed' ? { dismissReason: 'Marked as low relevance by user' } : {}),
      },
    }));
    showToast(`Opportunity marked as ${newStatus}`);
  };

  const handleRestore = () => {
    setData((prev) => ({
      ...prev,
      opportunity: {
        ...prev.opportunity,
        status: 'Reviewed',
        updatedAt: 'Just now',
        dismissReason: undefined,
      },
    }));
    showToast('Opportunity restored to Reviewed');
  };

  const handleTaskCreated = (task: { title: string; priority: string; description: string }) => {
    setData((prev) => ({
      ...prev,
      opportunity: {
        ...prev.opportunity,
        status: 'Task Created',
        updatedAt: 'Just now',
      },
    }));
    showToast(`Task created: "${task.title}"`);
  };

  const opp = data.opportunity;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#EDEDED] pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#18181B] border border-emerald-500/40 text-xs text-white shadow-xl shadow-black/60 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top back breadcrumb strip */}
      <div className="border-b border-[#27272A] bg-[#09090B]/80 px-6 py-2.5">
        <Link
          href="/opportunities"
          className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Opportunities</span>
        </Link>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {/* Header */}
        <OpportunityDetailHeader
          opportunity={opp}
          onCreateTask={() => setIsTaskSheetOpen(true)}
          onStatusChange={handleStatusChange}
        />

        {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Column (8 cols on desktop) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Why This Opportunity Exists */}
            <OpportunityOverview whyItExists={data.whyItExists} />

            {/* Metrics Strip */}
            <OpportunityMetrics metrics={data.metrics} />

            {/* Evidence Section */}
            <OpportunityEvidence evidence={data.evidence} />

            {/* Recommended Action Card */}
            <OpportunityRecommendation
              recommendation={data.recommendation}
              onCreateTask={() => setIsTaskSheetOpen(true)}
            />

            {/* Related Keywords */}
            <RelatedKeywords
              keywords={data.relatedKeywords}
              entityLabel={opp.entityLabel}
            />

            {/* Related Cross-Specialist Findings */}
            <RelatedFindings findings={data.relatedFindings} />
          </div>

          {/* Side Panel (4 cols on desktop) */}
          <div className="lg:col-span-4 space-y-4">
            <OpportunitySidePanel
              opportunity={opp}
              onRestore={handleRestore}
              onStatusChange={handleStatusChange}
            />
          </div>
        </div>
      </div>

      {/* Create Task Modal / Sheet */}
      <OpportunityCreateTaskSheet
        isOpen={isTaskSheetOpen}
        onClose={() => setIsTaskSheetOpen(false)}
        opportunity={opp}
        suggestedDescription={data.recommendation.suggestedTaskDescription}
        onTaskCreated={handleTaskCreated}
      />
    </div>
  );
}
