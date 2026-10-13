import * as React from 'react';
import type { Metadata } from 'next';
import { RankingsPageContent } from '@/components/rankings/rankings-page';

export const metadata: Metadata = {
  title: 'Rankings | BrandSure SEO',
  description:
    'Monitor keyword positions, movement, ranking distribution and SERP history for tracked clients.',
};

import { getCurrentClient } from '@/lib/auth/client-access';
import { getClientRankings } from '@/lib/data/rankings';

export default async function RankingsPage() {
  const activeClient = await getCurrentClient();
  const { data: initialRankings, distribution } = activeClient
    ? await getClientRankings(activeClient.id, { pageSize: 100 })
    : { data: [], distribution: undefined };

  return (
    <React.Suspense
      fallback={
        <div className="w-full space-y-6 animate-pulse">
          <div className="h-10 w-64 rounded bg-slate-800" />
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-slate-800" />
            ))}
          </div>
          <div className="h-28 w-full rounded-xl bg-slate-800" />
          <div className="h-12 w-full rounded-lg bg-slate-800" />
          <div className="h-96 w-full rounded-lg bg-slate-800" />
        </div>
      }
    >
      <RankingsPageContent
        initialRankings={initialRankings}
        initialDistribution={distribution?.distribution}
      />
    </React.Suspense>
  );
}
