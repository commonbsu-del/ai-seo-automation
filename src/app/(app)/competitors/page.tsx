import { Suspense } from 'react';
import { Metadata } from 'next';
import { CompetitorsPageContent } from '@/components/competitors/competitors-page';

export const metadata: Metadata = {
  title: 'Competitors | BrandSure SEO',
  description: 'Monitor competitor rankings, keyword gaps and website changes for your client workspaces.',
};

import { getCurrentClient } from '@/lib/auth/client-access';
import { getClientCompetitors } from '@/lib/data/competitors';

export default async function CompetitorsPage() {
  const activeClient = await getCurrentClient();
  const { data: initialCompetitors } = activeClient
    ? await getClientCompetitors(activeClient.id, { pageSize: 100 })
    : { data: [] };

  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            ))}
          </div>
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl" />
          <div className="h-96 bg-slate-100 dark:bg-slate-800 rounded-xl" />
        </div>
      }
    >
      <CompetitorsPageContent initialCompetitors={initialCompetitors} />
    </Suspense>
  );
}
