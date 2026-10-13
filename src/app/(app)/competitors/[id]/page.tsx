import { Suspense } from 'react';
import { Metadata } from 'next';
import { CompetitorDetailPageContent } from '@/components/competitors/competitor-detail-page';
import { getCurrentClient } from '@/lib/auth/client-access';
import { getCompetitorDetail } from '@/lib/data/competitors';

interface CompetitorPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: CompetitorPageProps): Promise<Metadata> {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const detail = activeClient ? await getCompetitorDetail(activeClient.id, id) : null;
  const name = detail ? detail.competitor.name : id;

  return {
    title: `${name} — Competitor Intelligence | BrandSure SEO`,
    description: `Track keyword gaps, ranking changes, and website modification signals for ${name}.`,
  };
}

export default async function CompetitorDetailPage({ params }: CompetitorPageProps) {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const initialData = activeClient ? await getCompetitorDetail(activeClient.id, id) : null;

  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-14 bg-slate-100 dark:bg-slate-800 rounded-xl w-1/2" />
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            ))}
          </div>
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl w-1/3" />
          <div className="h-72 bg-slate-100 dark:bg-slate-800 rounded-xl" />
        </div>
      }
    >
      <CompetitorDetailPageContent id={id} initialData={initialData} />
    </Suspense>
  );
}
