import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { getCurrentClient } from '@/lib/auth/client-access';
import { getReportDetail } from '@/lib/data/reports';
import { ReportViewer } from '@/components/reports/report-viewer';
import { Button } from '@/components/ui/button';

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ReportPageProps): Promise<Metadata> {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const res = activeClient ? await getReportDetail(activeClient.id, id) : null;
  const title = res?.ok && res.report ? res.report.title : 'SEO Report';

  return {
    title: `${title} | BrandSure SEO`,
    description: 'Executive SEO performance audit and search intelligence report.',
  };
}

export default async function ReportDetailPage({ params }: ReportPageProps) {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const res = activeClient ? await getReportDetail(activeClient.id, id) : null;

  if (!res?.ok || !res.report) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-600" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Report not found
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          The report you&apos;re looking for doesn&apos;t exist or is not accessible in this client workspace.
        </p>
        <Link href="/reports">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back to Reports
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse max-w-[1100px] mx-auto py-6">
          <div className="h-36 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="h-24 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="h-64 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
        </div>
      }
    >
      <ReportViewer
        report={res.report}
        detailData={res.detail}
        clientName={activeClient?.name}
        dataQuality={(res.rawReport as Record<string, unknown>)?.data_quality as Record<string, unknown>}
      />
    </Suspense>
  );
}
