'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CompetitorDetailData } from '@/data/mock-competitors';
import { useActiveClient } from '@/contexts/client-context';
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
  initialData?: CompetitorDetailData | null;
}

export function CompetitorDetailPageContent({
  id,
  initialData,
}: CompetitorDetailPageContentProps) {
  const { activeClient } = useActiveClient();
  const [activeTab, setActiveTab] = React.useState<CompetitorTabId>('overview');
  const [refreshSheetOpen, setRefreshSheetOpen] = React.useState(false);
  const [detailData, setDetailData] = React.useState<CompetitorDetailData | null>(
    initialData ?? null
  );

  // Re-fetch competitor detail strictly from Supabase via API route
  const fetchDetail = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      try {
        const res = await fetch(
          `/api/seo/competitors?clientId=${encodeURIComponent(cid)}&competitorId=${encodeURIComponent(id)}`
        );
        if (res.ok) {
          const json = await res.json();
          if (json?.ok && json.data) {
            setDetailData(json.data);
          }
        } else if (res.status === 404) {
          setDetailData(null);
        }
      } catch (err) {
        console.error('Failed to reload competitor detail from Supabase:', err);
      }
    },
    [activeClient?.id, id]
  );

  // Client switching isolation: reload competitor for new client
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (activeClient?.id && lastClientIdRef.current && lastClientIdRef.current !== activeClient.id) {
      lastClientIdRef.current = activeClient.id;
      setDetailData(null);
      fetchDetail(activeClient.id);
    } else if (activeClient?.id && !lastClientIdRef.current) {
      lastClientIdRef.current = activeClient.id;
    }
  }, [activeClient?.id, fetchDetail]);

  if (!detailData) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 mx-auto dark:bg-slate-800 dark:text-slate-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">
          Competitor Not Found
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          The competitor domain &quot;{id}&quot; was not found in the monitored catalog for {activeClient?.name || 'the active workspace'}.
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

      {/* 5. Refresh Analysis Modal Sheet */}
      <RefreshCompetitorSheet
        open={refreshSheetOpen}
        competitor={detailData.competitor}
        onClose={() => setRefreshSheetOpen(false)}
        onRefreshComplete={() => fetchDetail()}
      />
    </div>
  );
}
