import { Suspense } from 'react';
import { ReportsPageContent } from '@/components/reports/reports-page';

export const metadata = {
  title: 'SEO Reports | BrandSure SEO',
  description:
    'Generate, review and share professional SEO performance reports for your clients.',
};

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <div className="h-20 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-slate-200/50 dark:bg-slate-800/50" />
            ))}
          </div>
          <div className="h-10 rounded-lg bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="h-64 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
        </div>
      }
    >
      <ReportsPageContent />
    </Suspense>
  );
}
