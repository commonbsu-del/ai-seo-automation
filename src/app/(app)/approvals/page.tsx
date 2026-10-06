import { Suspense } from 'react';
import { Metadata } from 'next';
import { ApprovalsPageContent } from '@/components/approvals/approvals-page';
import { getCurrentClient } from '@/lib/auth/client-access';
import { getClientApprovals } from '@/lib/data/approvals';

export const metadata: Metadata = {
  title: 'SEO Approvals | BrandSure SEO',
  description: 'Review and approve proposed SEO changes, titles, meta descriptions, schema, and content updates.',
};

export default async function ApprovalsPage() {
  const activeClient = await getCurrentClient();
  const approvalsResult = activeClient ? await getClientApprovals(activeClient.id) : null;
  const initialApprovals = approvalsResult ? approvalsResult.data : [];

  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-slate-800/40 rounded-xl w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-800/40 rounded-xl" />
            ))}
          </div>
          <div className="h-10 bg-slate-800/40 rounded-xl w-1/2" />
          <div className="h-12 bg-slate-800/40 rounded-xl" />
          <div className="h-96 bg-slate-800/40 rounded-xl" />
        </div>
      }
    >
      <ApprovalsPageContent initialApprovals={initialApprovals} />
    </Suspense>
  );
}
