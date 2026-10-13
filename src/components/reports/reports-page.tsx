'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/toast';
import {
  formatReportDate,
  type ReportRecord,
} from '@/data/mock-reports';
import { ReportsHeader } from './reports-header';
import { ReportsSummary } from './reports-summary';
import { ReportsToolbar, type ReportsFilterState } from './reports-toolbar';
import { ReportsList } from './reports-list';
import { GenerateReportDialog } from './generate-report-dialog';
import { useActiveClient } from '@/contexts/client-context';

const INITIAL_FILTERS: ReportsFilterState = {
  search: '',
  type: 'all',
  period: 'all',
  status: 'all',
  generatedBy: 'all',
};

export function ReportsPageContent({ initialReports }: { initialReports?: ReportRecord[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const clientName = activeClient?.name || 'Wexley';

  // State from real stored Supabase reports
  const [reports, setReports] = React.useState<ReportRecord[]>(() =>
    initialReports !== undefined ? initialReports : []
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const [filters, setFilters] = React.useState<ReportsFilterState>(INITIAL_FILTERS);
  const [sortBy, setSortBy] = React.useState('newest');
  const [generateOpen, setGenerateOpen] = React.useState(false);

  // Fetch client reports from Supabase API (0 n8n calls)
  const fetchReports = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      setIsLoading(true);
      try {
        const res = await fetch(`/api/seo/reports?clientId=${encodeURIComponent(cid)}&pageSize=100`);
        if (!res.ok) throw new Error('Failed to load reports from database.');
        const json = await res.json();
        if (json?.ok && Array.isArray(json.data)) {
          setReports(json.data);
        }
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [activeClient?.id]
  );

  // Client switching: clear old reports state and reload new client data
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (activeClient?.id && lastClientIdRef.current && lastClientIdRef.current !== activeClient.id) {
      lastClientIdRef.current = activeClient.id;
      setReports([]);
      fetchReports(activeClient.id);
    } else if (activeClient?.id) {
      lastClientIdRef.current = activeClient.id;
    }
  }, [activeClient?.id, fetchReports]);

  // Derived values
  const generatedByOptions = React.useMemo(() => {
    const set = new Set(reports.map((r) => r.generatedBy));
    return Array.from(set);
  }, [reports]);

  const latestReport = React.useMemo(() => {
    const ready = reports.filter((r) => r.status === 'Ready' || r.status === 'Partial');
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
      partial: reports.filter((r) => r.status === 'Partial').length,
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
  const handleRetry = (_id: string) => {
    setGenerateOpen(true);
  };

  const handleDuplicate = (_id: string) => {
    showToast({
      title: 'Duplicate Report',
      description: 'To duplicate, generate a new report with custom dates.',
      type: 'info',
    });
  };

  const handleArchive = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Archived' as const } : r))
    );
    showToast({ title: 'Report Archived', type: 'info' });
  };

  const handleDelete = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast({ title: 'Report Removed from View', type: 'info' });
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

  const handleReportCreated = (newReportId: string) => {
    showToast({
      title: 'Report Generated',
      description: 'SEO-14 report has been successfully persisted.',
      type: 'success',
    });
    fetchReports(activeClient?.id);
    router.push(`/reports/${newReportId}`);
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
          partial={statusCounts.partial}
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
        {isLoading ? (
          <div className="rounded-lg border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/40 p-12 text-center text-slate-500 text-sm">
            Loading reports from Supabase...
          </div>
        ) : (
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
        )}
      </div>

      {/* ── Generate Report Dialog Modal ────────────────────── */}
      <GenerateReportDialog
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        onReportCreated={handleReportCreated}
      />
    </div>
  );
}
