'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/toast';
import type { CompetitorItem } from '@/data/mock-competitors';
import { useActiveClient } from '@/contexts/client-context';
import { CompetitorsHeader } from './competitors-header';
import {
  CompetitorsSummary,
  type CompetitorSummaryFilter,
} from './competitors-summary';
import {
  CompetitorsToolbar,
  type CompetitorsFilterState,
  type CompetitorsColumnVisibilityState,
} from './competitors-toolbar';
import {
  CompetitorsTable,
  type CompetitorSortField,
  type SortOrder,
} from './competitors-table';
import { AddCompetitorSheet } from './add-competitor-sheet';
import { RefreshCompetitorSheet } from './refresh-competitor-sheet';

const INITIAL_FILTERS: CompetitorsFilterState = {
  search: '',
  type: 'all',
  status: 'all',
  activity: 'all',
};

const INITIAL_COLUMNS: CompetitorsColumnVisibilityState = {
  competitor: true,
  type: true,
  rankingKeywords: true,
  top3: true,
  top10: true,
  keywordGaps: true,
  recentChanges: true,
  lastChecked: true,
  actions: true,
};

interface CompetitorsPageContentProps {
  initialCompetitors?: CompetitorItem[];
}

export function CompetitorsPageContent({
  initialCompetitors,
}: CompetitorsPageContentProps = {}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const clientName = activeClient?.name || 'Workspace';

  // Competitors list state initialized from server prop
  const [competitors, setCompetitors] = React.useState<CompetitorItem[]>(
    initialCompetitors ?? []
  );
  const [filters, setFilters] = React.useState<CompetitorsFilterState>(INITIAL_FILTERS);
  const [summaryFilter, setSummaryFilter] = React.useState<CompetitorSummaryFilter>('all');
  const [sortField, setSortField] = React.useState<CompetitorSortField>('rankingKeywords');
  const [sortOrder, setSortOrder] = React.useState<SortOrder>('desc');

  // Columns & Pagination
  const [columns, setColumns] = React.useState<CompetitorsColumnVisibilityState>(INITIAL_COLUMNS);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  // Sheets
  const [addSheetOpen, setAddSheetOpen] = React.useState(false);
  const [refreshTarget, setRefreshTarget] = React.useState<CompetitorItem | null>(null);

  // Re-fetch competitors strictly from Supabase
  const fetchCompetitors = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      try {
        const res = await fetch(`/api/seo/competitors?clientId=${encodeURIComponent(cid)}&pageSize=100`);
        if (res.ok) {
          const json = await res.json();
          if (json?.ok && Array.isArray(json.data)) {
            setCompetitors(json.data);
          }
        }
      } catch (err) {
        console.error('Failed to reload competitors from Supabase:', err);
      }
    },
    [activeClient?.id]
  );

  // Client switching: clear and re-fetch for new client
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (activeClient?.id && lastClientIdRef.current && lastClientIdRef.current !== activeClient.id) {
      lastClientIdRef.current = activeClient.id;
      setCompetitors([]);
      setCurrentPage(1);
      fetchCompetitors(activeClient.id);
    } else if (activeClient?.id && !lastClientIdRef.current) {
      lastClientIdRef.current = activeClient.id;
    }
  }, [activeClient?.id, fetchCompetitors]);

  // Active filter count
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.type !== 'all') count++;
    if (filters.status !== 'all') count++;
    if (filters.activity !== 'all') count++;
    if (summaryFilter !== 'all') count++;
    return count;
  }, [filters, summaryFilter]);

  // Handle summary metric filter
  const handleSummaryFilterChange = (f: CompetitorSummaryFilter) => {
    setSummaryFilter(f);
    setCurrentPage(1);

    if (f === 'all') {
      setFilters(INITIAL_FILTERS);
    } else if (f === 'gaps') {
      setFilters((prev) => ({ ...prev, activity: 'all' }));
    } else if (f === 'changes') {
      setFilters((prev) => ({ ...prev, activity: 'changes' }));
    } else if (f === 'threats') {
      setFilters((prev) => ({ ...prev, activity: 'all' }));
    }
  };

  const handleSort = (field: CompetitorSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder(field === 'name' ? 'asc' : 'desc');
    }
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSummaryFilter('all');
    setCurrentPage(1);
  };

  const handleAskManager = (item: CompetitorItem) => {
    const prompt = encodeURIComponent(
      `Analyze competitor ${item.name} (${item.domain}) and explain the most important SEO threats and keyword gaps for ${clientName}.`
    );
    router.push(`/manager?q=${prompt}`);
  };

  const handleCreateTask = (item: CompetitorItem) => {
    showToast({
      title: 'Task Created',
      description: `Competitor gap analysis task created for ${item.name}.`,
      type: 'success',
    });
  };

  const handleAddCompetitor = () => {
    fetchCompetitors();
  };

  // Filtered & Sorted
  const filteredAndSortedCompetitors = React.useMemo(() => {
    let result = [...competitors];

    // Summary strip quick filter
    if (summaryFilter === 'gaps') {
      result = result.filter((c) => c.keywordGaps >= 5);
    } else if (summaryFilter === 'threats') {
      result = result.filter((c) => c.top3 >= 5 || c.top10 >= 10);
    }

    // Search filter
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.domain.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (filters.type !== 'all') {
      result = result.filter((c) => c.type === filters.type);
    }

    // Status filter
    if (filters.status !== 'all') {
      result = result.filter((c) => c.status === filters.status);
    }

    // Activity filter
    if (filters.activity !== 'all') {
      result = result.filter((c) => c.recentChangesType === filters.activity);
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'rankingKeywords':
          comparison = a.rankingKeywords - b.rankingKeywords;
          break;
        case 'top3':
          comparison = a.top3 - b.top3;
          break;
        case 'top10':
          comparison = a.top10 - b.top10;
          break;
        case 'keywordGaps':
          comparison = a.keywordGaps - b.keywordGaps;
          break;
        case 'lastChecked':
          comparison = (a.lastCheckedAt || '').localeCompare(b.lastCheckedAt || '');
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [competitors, filters, summaryFilter, sortField, sortOrder]);

  // Pagination slice
  const totalItems = filteredAndSortedCompetitors.length;
  const paginatedCompetitors = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedCompetitors.slice(start, start + pageSize);
  }, [filteredAndSortedCompetitors, currentPage, pageSize]);

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Page Header */}
      <CompetitorsHeader
        clientName={clientName}
        onOpenAddCompetitor={() => setAddSheetOpen(true)}
        totalCompetitors={competitors.length}
      />

      {/* 2. Summary Metric Cards */}
      <CompetitorsSummary
        totalCompetitors={competitors.length}
        totalKeywordGaps={competitors.reduce((acc, c) => acc + c.keywordGaps, 0)}
        importantChanges={competitors.reduce((acc, c) => acc + c.recentChanges, 0)}
        rankingThreats={competitors.filter((c) => c.keywordGaps > 5 || c.top3 > 10).length}
        activeFilter={summaryFilter}
        onFilterChange={handleSummaryFilterChange}
      />

      {/* 3. Toolbar */}
      <CompetitorsToolbar
        filters={filters}
        onFilterChange={(newFilters: CompetitorsFilterState) => {
          setFilters(newFilters);
          setCurrentPage(1);
        }}
        columnVisibility={columns}
        onToggleColumn={(col) => setColumns((prev) => ({ ...prev, [col]: !prev[col] }))}
        activeFilterCount={activeFilterCount}
        totalFilteredCount={totalItems}
        onResetFilters={handleResetFilters}
      />

      {/* 4. Table */}
      <CompetitorsTable
        items={paginatedCompetitors}
        columns={columns}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onRefreshAnalysis={(comp: CompetitorItem) => setRefreshTarget(comp)}
        onAskManager={handleAskManager}
        onCreateTask={handleCreateTask}
        onResetFilters={handleResetFilters}
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
        onPageSizeChange={(newSize: number) => {
          setPageSize(newSize);
          setCurrentPage(1);
        }}
      />

      {/* Add Competitor Sheet */}
      <AddCompetitorSheet
        open={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        onAddCompetitor={handleAddCompetitor}
      />

      {/* Refresh Analysis Sheet */}
      {refreshTarget && (
        <RefreshCompetitorSheet
          open={Boolean(refreshTarget)}
          competitor={refreshTarget}
          competitorName={refreshTarget.name}
          onClose={() => setRefreshTarget(null)}
          onRefreshComplete={() => {
            fetchCompetitors();
          }}
        />
      )}
    </div>
  );
}
