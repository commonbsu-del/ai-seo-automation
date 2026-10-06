'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/toast';
import { MOCK_CLIENT_WORKSPACES } from '@/data/mock-clients';
import {
  MOCK_OPPORTUNITIES,
  type OpportunityItem,
  type OpportunityPriority,
  type OpportunityStatus,
} from '@/data/mock-opportunities';
import { OpportunitiesHeader } from './opportunities-header';
import {
  OpportunitiesSummary,
  type OpportunitySummaryFilter,
} from './opportunities-summary';
import {
  OpportunitiesToolbar,
  type OpportunitiesFilterState,
  type OpportunitiesColumnVisibilityState,
} from './opportunities-toolbar';
import {
  OpportunitiesTable,
  type OpportunitySortField,
  type SortOrder,
} from './opportunities-table';
import { OpportunityCard } from './opportunity-card';
import { OpportunityCreateTaskSheet } from './opportunity-create-task-sheet';

const INITIAL_FILTERS: OpportunitiesFilterState = {
  search: '',
  type: 'all',
  priority: 'all',
  agent: 'all',
  status: 'all',
  entity: 'all',
};

const INITIAL_COLUMNS: OpportunitiesColumnVisibilityState = {
  opportunity: true,
  priority: true,
  type: true,
  entity: true,
  potential: true,
  source: true,
  status: true,
  updated: true,
  actions: true,
};

import { useActiveClient } from '@/contexts/client-context';

interface OpportunitiesPageContentProps {
  initialOpportunities?: OpportunityItem[];
}

export function OpportunitiesPageContent({
  initialOpportunities,
}: OpportunitiesPageContentProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  // Dynamic client detection
  const clientName = activeClient?.name || 'Wexley';
  const clientId = activeClient?.id || 'wexley';

  // Local state for opportunities
  const [opportunities, setOpportunities] = React.useState<OpportunityItem[]>(
    initialOpportunities !== undefined ? initialOpportunities : MOCK_OPPORTUNITIES
  );
  const [filters, setFilters] = React.useState<OpportunitiesFilterState>(INITIAL_FILTERS);
  const [summaryFilter, setSummaryFilter] = React.useState<OpportunitySummaryFilter>('all');
  const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table');
  const [sortField, setSortField] = React.useState<OpportunitySortField>('priority');
  const [sortOrder, setSortOrder] = React.useState<SortOrder>('asc');

  // Columns & Pagination
  const [columns, setColumns] = React.useState<OpportunitiesColumnVisibilityState>(INITIAL_COLUMNS);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  // Task creation sheet
  const [taskTarget, setTaskTarget] = React.useState<OpportunityItem | null>(null);

  // Active filter count
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.type !== 'all') count++;
    if (filters.priority !== 'all') count++;
    if (filters.agent !== 'all') count++;
    if (filters.status !== 'all') count++;
    if (filters.entity !== 'all') count++;
    if (summaryFilter !== 'all') count++;
    return count;
  }, [filters, summaryFilter]);

  // Handle summary strip filter click
  const handleSummaryFilterChange = (sf: OpportunitySummaryFilter) => {
    setSummaryFilter(sf);
    setCurrentPage(1);

    if (sf === 'all') {
      setFilters(INITIAL_FILTERS);
    } else if (sf === 'Completed') {
      setFilters((prev) => ({ ...prev, status: 'Completed', priority: 'all' }));
    } else {
      setFilters((prev) => ({ ...prev, priority: sf as OpportunityPriority, status: 'all' }));
    }
  };

  const handleSort = (field: OpportunitySortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSummaryFilter('all');
    setCurrentPage(1);
  };

  // Actions
  const handleAskManager = (item: OpportunityItem) => {
    const prompt = encodeURIComponent(
      `Analyze SEO opportunity: "${item.title}" for ${item.entityLabel} (${item.type}). Source agent: ${item.sourceAgent}. What is the recommended roadmap to capture this ${item.potential}?`
    );
    router.push(`/manager?q=${prompt}`);
  };

  const handleStatusChange = (id: string, newStatus: OpportunityStatus) => {
    setOpportunities((prev) =>
      prev.map((op) => (op.id === id ? { ...op, status: newStatus } : op))
    );
    showToast({
      title: 'Status Updated',
      description: `Opportunity marked as "${newStatus}".`,
      type: 'info',
    });
  };

  const handleTaskCreated = (opportunityId: string) => {
    setOpportunities((prev) =>
      prev.map((op) =>
        op.id === opportunityId ? { ...op, status: 'Task Created' } : op
      )
    );
  };

  // Filtered & Sorted opportunities
  const filteredAndSortedOpportunities = React.useMemo(() => {
    let result = [...opportunities];

    // Search filter
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (op) =>
          op.title.toLowerCase().includes(q) ||
          op.entityLabel.toLowerCase().includes(q) ||
          (op.subtitle && op.subtitle.toLowerCase().includes(q))
      );
    }

    // Type filter
    if (filters.type !== 'all') {
      result = result.filter((op) => op.type === filters.type);
    }

    // Priority filter
    if (filters.priority !== 'all') {
      result = result.filter((op) => op.priority === filters.priority);
    }

    // Agent filter
    if (filters.agent !== 'all') {
      result = result.filter((op) => op.sourceAgent === filters.agent);
    }

    // Status filter
    if (filters.status !== 'all') {
      result = result.filter((op) => op.status === filters.status);
    }

    // Entity filter
    if (filters.entity !== 'all') {
      result = result.filter((op) => op.entityType === filters.entity);
    }

    // Sorting: Default Priority (Critical -> High -> Medium -> Low), then newest first
    const priorityWeight: Record<OpportunityPriority, number> = {
      Critical: 0,
      High: 1,
      Medium: 2,
      Low: 3,
    };

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'priority': {
          comparison = priorityWeight[a.priority] - priorityWeight[b.priority];
          if (comparison === 0) {
            comparison = a.createdAt.localeCompare(b.createdAt);
          }
          break;
        }
        case 'potential':
          comparison = a.potential.localeCompare(b.potential);
          break;
        case 'updated':
          comparison = a.updatedAt.localeCompare(b.updatedAt);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [opportunities, filters, sortField, sortOrder]);

  const totalItems = filteredAndSortedOpportunities.length;
  const paginatedOpportunities = React.useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAndSortedOpportunities.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedOpportunities, currentPage, pageSize]);

  return (
    <div className="space-y-3.5 pb-12">
      {/* 1. Page Header */}
      <OpportunitiesHeader
        clientName={clientName}
        lastUpdated="Today, 11:20 AM"
        totalOpportunities={opportunities.length}
        onOpenQuickTask={() => setTaskTarget(opportunities[0])}
      />

      {/* 2. Compact KPI Summary */}
      <OpportunitiesSummary
        total={opportunities.length}
        critical={opportunities.filter((o) => o.priority === 'Critical').length}
        high={opportunities.filter((o) => o.priority === 'High').length}
        medium={opportunities.filter((o) => o.priority === 'Medium').length}
        completed={opportunities.filter((o) => o.status === 'Completed').length}
        activeFilter={summaryFilter}
        onFilterChange={handleSummaryFilterChange}
      />

      {/* 3. Unified Single Horizontal Toolbar */}
      <OpportunitiesToolbar
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        columnVisibility={columns}
        onToggleColumn={(col) =>
          setColumns((prev) => ({ ...prev, [col]: !prev[col] }))
        }
        activeFilterCount={activeFilterCount}
        totalFilteredCount={totalItems}
      />

      {/* 4. Main View: Table or Cards */}
      {viewMode === 'table' ? (
        <OpportunitiesTable
          items={paginatedOpportunities}
          columns={columns}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          onOpenCreateTask={(item) => setTaskTarget(item)}
          onAskManager={handleAskManager}
          onStatusChange={handleStatusChange}
          onResetFilters={handleResetFilters}
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
        />
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {paginatedOpportunities.map((op) => (
              <OpportunityCard
                key={op.id}
                item={op}
                onOpenCreateTask={(item) => setTaskTarget(item)}
              />
            ))}
          </div>

          {/* Card view simple pagination */}
          {totalItems > pageSize && (
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-3 dark:border-slate-800/80 text-xs text-slate-500">
              <span>
                Showing {Math.min(totalItems, (currentPage - 1) * pageSize + 1)} to{' '}
                {Math.min(totalItems, currentPage * pageSize)} of {totalItems}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(Math.ceil(totalItems / pageSize), p + 1)
                    )
                  }
                  disabled={currentPage >= Math.ceil(totalItems / pageSize)}
                  className="rounded border border-slate-200 px-2 py-1 text-xs dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Task Slide-over Sheet */}
      {taskTarget && (
        <OpportunityCreateTaskSheet
          open={Boolean(taskTarget)}
          opportunity={taskTarget}
          onClose={() => setTaskTarget(null)}
          onTaskCreated={handleTaskCreated}
        />
      )}
    </div>
  );
}
