import { Suspense } from 'react';
import { Metadata } from 'next';
import { OpportunitiesPageContent } from '@/components/opportunities/opportunities-page';

export const metadata: Metadata = {
  title: 'SEO Opportunities | BrandSure SEO',
  description: 'Prioritize and execute high-impact SEO growth opportunities across keywords, rankings, products, and technical health.',
};

import { getCurrentClient } from '@/lib/auth/client-access';
import { getClientOpportunities } from '@/lib/data/opportunities';

export default async function OpportunitiesPage() {
  const activeClient = await getCurrentClient();
  const { data: initialOpportunities } = activeClient
    ? await getClientOpportunities(activeClient.id, { pageSize: 100 })
    : { data: [] };

  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-slate-800/40 rounded-xl w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-800/40 rounded-xl" />
            ))}
          </div>
          <div className="h-12 bg-slate-800/40 rounded-xl" />
          <div className="h-96 bg-slate-800/40 rounded-xl" />
        </div>
      }
    >
      <OpportunitiesPageContent initialOpportunities={initialOpportunities} />
    </Suspense>
  );
}
