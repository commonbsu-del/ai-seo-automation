'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  MOCK_COMPETITORS,
  ESTRE_COMPETITOR_DETAIL,
  type CompetitorDetailData,
} from '@/data/mock-competitors';
import { CompetitorDetailHeader } from './competitor-detail-header';
import { CompetitorDetailSummary } from './competitor-summary';
import { CompetitorTabs, type CompetitorTabId } from './competitor-tabs';
import { CompetitorOverviewTab } from './competitor-overview';
import { CompetitorKeywordsTab } from './competitor-keywords';
import { KeywordGapsTab } from './keyword-gaps';
import { RankingChangesTab } from './ranking-changes';
import { WebsiteChangesTab } from './website-changes';
import { RefreshCompetitorSheet } from './refresh-competitor-sheet';

export interface CompetitorDetailPageContentProps {
  id: string;
}

export function CompetitorDetailPageContent({ id }: CompetitorDetailPageContentProps) {
  const [activeTab, setActiveTab] = React.useState<CompetitorTabId>('overview');
  const [refreshSheetOpen, setRefreshSheetOpen] = React.useState(false);

  // Look up competitor
  const matchedCompetitor = MOCK_COMPETITORS.find(
    (c) => c.id.toLowerCase() === id.toLowerCase()
  );

  // Detail data (uses rich ESTRE_COMPETITOR_DETAIL for estre, or adapts matched competitor)
  const detailData: CompetitorDetailData | null = React.useMemo(() => {
    if (!matchedCompetitor) return null;

    if (matchedCompetitor.id === 'estre') {
      return ESTRE_COMPETITOR_DETAIL;
    }

    // Realistic fallback data adaptation for other competitors
    return {
      competitor: matchedCompetitor,
      topThreats: [
        {
          severity: 'HIGH',
          keyword: `${matchedCompetitor.name.toLowerCase()} sofa set`,
          competitorRank: 3,
          wexleyRank: 18,
          gapPositions: 15,
          volume: 3200,
          url: '/collections/sofas',
        },
      ],
      recentSignals: [
        {
          type: 'Ranking Gain',
          title: 'living room furniture',
          detail: 'Gained 2 positions',
          date: 'Yesterday',
        },
      ],
      keywords: ESTRE_COMPETITOR_DETAIL.keywords.map((k, i) => ({
        ...k,
        id: `k-${matchedCompetitor.id}-${i}`,
        competitorUrl: k.competitorUrl.replace('estre', matchedCompetitor.id),
      })),
      keywordGaps: ESTRE_COMPETITOR_DETAIL.keywordGaps.slice(0, matchedCompetitor.keywordGaps || 3),
      rankingChanges: ESTRE_COMPETITOR_DETAIL.rankingChanges.slice(0, 4),
      rankingTrendHistory: ESTRE_COMPETITOR_DETAIL.rankingTrendHistory,
      websiteChanges: ESTRE_COMPETITOR_DETAIL.websiteChanges,
      baselineBreakdown: ESTRE_COMPETITOR_DETAIL.baselineBreakdown,
    };
  }, [matchedCompetitor]);

  if (!matchedCompetitor || !detailData) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 mx-auto dark:bg-slate-800 dark:text-slate-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">
          Competitor Not Found
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          The competitor domain &quot;{id}&quot; is not currently in the monitored catalog for Wexley.
        </p>
        <Link href="/competitors">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs cursor-pointer">
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Back to Competitors</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Detail Header */}
      <CompetitorDetailHeader
        competitor={detailData.competitor}
        onRefreshAnalysis={() => setRefreshSheetOpen(true)}
      />

      {/* 2. Detail Summary Strip */}
      <CompetitorDetailSummary
        rankingKeywords={detailData.competitor.rankingKeywords}
        top3={detailData.competitor.top3}
        top10={detailData.competitor.top10}
        keywordGaps={detailData.competitor.keywordGaps}
        rankingChanges={detailData.rankingChanges.length}
        websiteSignals={detailData.websiteChanges.length}
      />

      {/* 3. Detail Tabs Bar */}
      <CompetitorTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        keywordsCount={detailData.keywords.length}
        keywordGapsCount={detailData.keywordGaps.length}
        rankingChangesCount={detailData.rankingChanges.length}
        websiteSignalsCount={detailData.websiteChanges.length}
      />

      {/* 4. Active Tab Content */}
      <div className="pt-1">
        {activeTab === 'overview' && (
          <CompetitorOverviewTab
            data={detailData}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'keywords' && (
          <CompetitorKeywordsTab
            keywords={detailData.keywords}
            competitorName={detailData.competitor.name}
          />
        )}

        {activeTab === 'keyword-gaps' && (
          <KeywordGapsTab
            gaps={detailData.keywordGaps}
            competitorName={detailData.competitor.name}
          />
        )}

        {activeTab === 'ranking-changes' && (
          <RankingChangesTab
            changes={detailData.rankingChanges}
            trendHistory={detailData.rankingTrendHistory}
            competitorName={detailData.competitor.name}
          />
        )}

        {activeTab === 'website-changes' && (
          <WebsiteChangesTab
            changes={detailData.websiteChanges}
            baselineBreakdown={detailData.baselineBreakdown}
            competitorName={detailData.competitor.name}
          />
        )}
      </div>

      {/* Refresh Analysis Sheet */}
      <RefreshCompetitorSheet
        open={refreshSheetOpen}
        competitorName={detailData.competitor.name}
        onClose={() => setRefreshSheetOpen(false)}
      />
    </div>
  );
}
