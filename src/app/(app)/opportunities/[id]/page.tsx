import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { getCurrentClient } from '@/lib/auth/client-access';
import { getOpportunityDetail } from '@/lib/data/opportunities';
import { getOpportunityDetailById } from '@/data/mock-opportunities';
import { OpportunityDetailPage } from '@/components/opportunities/opportunity-detail-page';

interface OpportunityPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OpportunityPageProps): Promise<Metadata> {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const detail = activeClient ? await getOpportunityDetail(activeClient.id, id) : getOpportunityDetailById(id);
  const title = detail ? detail.opportunity.title : 'Opportunity Detail';

  return {
    title: `${title} | SEO Opportunities | BrandSure SEO`,
    description: detail ? detail.whyItExists : 'Prioritize and execute high-impact SEO growth opportunities.',
  };
}

export default async function OpportunityDetailPageWrapper({ params }: OpportunityPageProps) {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const detailData = activeClient ? await getOpportunityDetail(activeClient.id, id) : getOpportunityDetailById(id);

  if (!detailData) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#EDEDED] p-6 lg:p-8 flex items-center justify-center">
        <div className="max-w-md w-full rounded-xl border border-[#27272A] bg-[#121214] p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Opportunity Not Found</h2>
            <p className="text-xs text-[#71717A] mt-1">
              No SEO opportunity matching &quot;{id}&quot; was found in this workspace.
            </p>
          </div>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] text-xs font-medium text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Opportunities</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="p-6 max-w-[1400px] mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-[#18181B] rounded-lg w-1/3" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-[#18181B] rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 h-96 bg-[#18181B] rounded-lg" />
            <div className="lg:col-span-4 h-96 bg-[#18181B] rounded-lg" />
          </div>
        </div>
      }
    >
      <OpportunityDetailPage initialData={detailData} />
    </Suspense>
  );
}
