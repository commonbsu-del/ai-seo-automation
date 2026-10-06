'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/toast';
import { MOCK_CLIENT_WORKSPACES } from '@/data/mock-clients';
import {
  MOCK_REPORTS,
  formatReportDate,
  type ReportRecord,
} from '@/data/mock-reports';
import { ReportsHeader } from './reports-header';
import { ReportsSummary } from './reports-summary';
import { ReportsToolbar, type ReportsFilterState } from './reports-toolbar';
import { ReportsList } from './reports-list';
import { GenerateReportDialog } from './generate-report-dialog';

const INITIAL_FILTERS: ReportsFilterState = {
  search: '',
  type: 'all',
  period: 'all',
  status: 'all',
  generatedBy: 'all',
};

import { useActiveClient } from '@/contexts/client-context';

export function ReportsPageContent({ initialReports }: { initialReports?: ReportRecord[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  // Client context
  const clientName = activeClient?.name || 'Wexley';
  const clientId = activeClient?.id || 'wexley';
  const clientSlug = activeClient?.slug || 'wexley';

  // State from real stored Supabase reports
  const [reports, setReports] = React.useState<ReportRecord[]>(() =>
    initialReports !== undefined ? initialReports : MOCK_REPORTS.filter((r) => r.clientId === clientSlug.toLowerCase() || r.clientId === clientId.toLowerCase())
  );

  React.useEffect(() => {
    if (initialReports !== undefined) {
      setReports(initialReports);
    } else {
      setReports(
        MOCK_REPORTS.filter((r) => r.clientId === clientSlug.toLowerCase() || r.clientId === clientId.toLowerCase())
      );
    }
  }, [initialReports, clientSlug, clientId]);
  const [filters, setFilters] = React.useState<ReportsFilterState>(INITIAL_FILTERS);
  const [sortBy, setSortBy] = React.useState('newest');
  const [generateOpen, setGenerateOpen] = React.useState(false);

  // Derived values
  const generatedByOptions = React.useMemo(() => {
    const set = new Set(reports.map((r) => r.generatedBy));
    return Array.from(set);
  }, [reports]);

  const latestReport = React.useMemo(() => {
    const ready = reports.filter((r) => r.status === 'Ready');
    if (ready.length === 0) return 'None';
    const sorted = [...ready].sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );
    return formatReportDate(sorted[0].generatedAt);
  }, [reports]);

  const summary = React.useMemo(() => {
    return {
      total: reports.length,
      monthly: reports.filter((r) => r.type === 'Monthly').length,
      weekly: reports.filter((r) => r.type === 'Weekly').length,
      custom: reports.filter((r) => r.type === 'Custom').length,
    };
  }, [reports]);

  const statusCounts = React.useMemo(() => {
    return {
      ready: reports.filter((r) => r.status === 'Ready').length,
      generating: reports.filter((r) => r.status === 'Generating').length,
      failed: reports.filter((r) => r.status === 'Failed').length,
      archived: reports.filter((r) => r.status === 'Archived').length,
    };
  }, [reports]);

  // Filtered & Sorted
  const filteredReports = React.useMemo(() => {
    let result = [...reports];

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.generatedBy.toLowerCase().includes(q)
      );
    }
    if (filters.type !== 'all') {
      result = result.filter((r) => r.type === filters.type);
    }
    if (filters.status !== 'all') {
      result = result.filter((r) => r.status === filters.status);
    }
    if (filters.period !== 'all') {
      result = result.filter(
        (r) =>
          r.periodStart.startsWith(filters.period) ||
          r.periodEnd.startsWith(filters.period) ||
          r.id.includes(filters.period)
      );
    }
    if (filters.generatedBy !== 'all') {
      result = result.filter((r) => r.generatedBy === filters.generatedBy);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'newest')
        return new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime();
      if (sortBy === 'oldest')
        return new Date(a.generatedAt).getTime() - new Date(b.generatedAt).getTime();
      return a.title.localeCompare(b.title);
    });

    return result;
  }, [reports, filters, sortBy]);

  // Actions
  const handleRetry = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Generating' as const } : r))
    );
    showToast({ title: 'Retrying Report', description: 'Report generation has been requeued.', type: 'info' });
    setTimeout(() => {
      setReports((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status: 'Ready' as const, sectionCount: 6 } : r
        )
      );
      showToast({ title: 'Report Ready', description: 'Report generated successfully.', type: 'success' });
    }, 2500);
  };

  const handleDuplicate = (id: string) => {
    const original = reports.find((r) => r.id === id);
    if (!original) return;
    const duplicated: ReportRecord = {
      ...original,
      id: `${original.id}-copy-${Date.now()}`,
      title: `${original.title} (Copy)`,
      generatedAt: new Date().toISOString(),
      status: 'Ready',
    };
    setReports((prev) => [duplicated, ...prev]);
    showToast({ title: 'Report Duplicated', description: `"${original.title}" has been duplicated.`, type: 'success' });
  };

  const handleArchive = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Archived' as const } : r))
    );
    showToast({ title: 'Report Archived', type: 'info' });
  };

  const handleDelete = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast({ title: 'Report Deleted', type: 'info' });
  };

  const handleDownloadPdf = () => {
    showToast({
      title: 'PDF Export',
      description: 'PDF download will be available when report export is connected.',
      type: 'info',
    });
  };

  const handleExportList = () => {
    showToast({
      title: 'Export Reports List',
      description: 'Exporting report inventory to CSV format.',
      type: 'info',
    });
  };

  const handlePrint = (id: string) => {
    router.push(`/reports/${id}`);
  };

  const handleGenerated = (title: string) => {
    showToast({
      title: 'Report Generated',
      description: `"${title}" is ready to view.`,
      type: 'success',
    });
    router.push('/reports/september-2026');
  };

  return (
    <div className="pb-12">
      {/* ── 1. Compact Header ───────────────────────────────── */}
      <ReportsHeader
        clientName={clientName}
        latestReport={latestReport}
        onGenerate={() => setGenerateOpen(true)}
        onExportList={handleExportList}
      />

      {/* ── 2. Compact Report Summary Strip (20px gap) ──────── */}
      <div className="mt-5">
        <ReportsSummary
          total={summary.total}
          monthly={summary.monthly}
          weekly={summary.weekly}
          custom={summary.custom}
          ready={statusCounts.ready}
          generating={statusCounts.generating}
          failed={statusCounts.failed}
          archived={statusCounts.archived}
        />
      </div>

      {/* ── 3. One Unified Toolbar (16px gap) ────────────────── */}
      <div className="mt-4">
        <ReportsToolbar
          filters={filters}
          onFilterChange={(f) => setFilters(f)}
          sortBy={sortBy}
          onSortChange={setSortBy}
          generatedByOptions={generatedByOptions}
          onExportList={handleExportList}
        />
      </div>

      {/* ── 4. Report Table Starts Immediately (14px gap) ───── */}
      <div className="mt-3.5">
        <ReportsList
          reports={filteredReports}
          onGenerate={() => setGenerateOpen(true)}
          onRetry={handleRetry}
          onDuplicate={handleDuplicate}
          onArchive={handleArchive}
          onDelete={handleDelete}
          onDownloadPdf={handleDownloadPdf}
          onPrint={handlePrint}
        />
      </div>

      {/* ── Generate Report Dialog Modal ────────────────────── */}
      <GenerateReportDialog
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        onGenerated={handleGenerated}
      />
    </div>
  );
}
