'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { ReportViewer } from '@/components/reports/report-viewer';
import { getReportById } from '@/data/mock-reports';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ReportDetailPage() {
  const params = useParams();
  const reportId = params.id as string;
  const report = getReportById(reportId);

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <AlertCircle className="h-10 w-10 text-slate-300 dark:text-slate-600" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Report not found
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          The report you&apos;re looking for doesn&apos;t exist or has been deleted.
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

  return <ReportViewer report={report} />;
}
