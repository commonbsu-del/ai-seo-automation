import { Suspense } from 'react';
import { Metadata } from 'next';
import { CompetitorsPageContent } from '@/components/competitors/competitors-page';

export const metadata: Metadata = {
  title: 'Competitors | BrandSure SEO',
  description: 'Monitor competitor rankings, keyword gaps and website changes for your client workspaces.',
};

export default function CompetitorsPage() {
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
      <CompetitorsPageContent />
    </Suspense>
  );
}
