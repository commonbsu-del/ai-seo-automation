'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import type { RankingItem } from '@/data/mock-rankings';
import { RankingsHeader } from './rankings-header';
import { RankingsKpis, type KpiRankFilter } from './rankings-kpis';
import { RankingDistribution } from './ranking-distribution';
import {
  RankingsToolbar,
  type RankingsFilterState,
  type RankingsColumnVisibilityState,
} from './rankings-toolbar';
import {
  RankingsTable,
  type RankingSortField,
  type SortOrder,
} from './rankings-table';
import { RankingDetailDrawer } from './ranking-detail-drawer';
import { RefreshRankingsDialog } from './refresh-rankings-dialog';
import { RankingsEmptyState } from './rankings-empty-state';

const INITIAL_FILTERS: RankingsFilterState = {
  search: '',
  position: 'all',
  movement: 'all',
  cluster: 'all',
  intent: 'all',
  lastChecked: 'all',
};

const INITIAL_COLUMNS: RankingsColumnVisibilityState = {
  keyword: true,
  current: true,
  previous: true,
  change: true,
  bestPosition: true,
  rankingUrl: true,
  cluster: true,
  intent: false,
  lastChecked: true,
  actions: true,
};

import { useActiveClient } from '@/contexts/client-context';
import type { RankingsKPIs, DistributionBucket } from '@/data/mock-rankings';

interface RankingsPageContentProps {
  initialRankings?: RankingItem[];
  initialKpis?: RankingsKPIs;
  initialDistribution?: DistributionBucket[];
}

export function RankingsPageContent({
  initialRankings,
  initialKpis,
  initialDistribution,
}: RankingsPageContentProps = {}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const baseRankings = initialRankings !== undefined ? initialRankings : [];
  const [rankings, setRankings] = React.useState<RankingItem[]>(baseRankings);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Client context
  const clientName = activeClient?.name || 'Wexley';

  // Simulation states (Normal, Loading, Empty, Error)
  const [simulationState, setSimulationState] = React.useState<
    'normal' | 'loading' | 'empty' | 'error'
  >('normal');
  const [lastChecked, setLastChecked] = React.useState('Today, 5:30 PM');

  // Filters & Sorting
  const [filters, setFilters] = React.useState<RankingsFilterState>(INITIAL_FILTERS);
  const [kpiFilter, setKpiFilter] = React.useState<KpiRankFilter>('all');
  const [distributionFilter, setDistributionFilter] = React.useState<string | null>(null);
  const [sortField, setSortField] = React.useState<RankingSortField>('current');
  const [sortOrder, setSortOrder] = React.useState<SortOrder>('asc');

  // Columns & Pagination
  const [columns, setColumns] = React.useState<RankingsColumnVisibilityState>(INITIAL_COLUMNS);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);

  // Dialog & Drawer state
  const [refreshDialogOpen, setRefreshDialogOpen] = React.useState(false);
  const [selectedRow, setSelectedRow] = React.useState<RankingItem | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  // Fetch / refresh rankings strictly from Supabase
  const fetchRankings = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      setIsRefreshing(true);
      try {
        const res = await fetch(
          `/api/seo/rankings?clientId=${encodeURIComponent(cid)}&pageSize=100`
        );
        if (!res.ok) {
          throw new Error('Failed to load rankings from database.');
        }
        const json = await res.json();
        if (json?.ok && Array.isArray(json.data)) {
          setRankings(json.data);
          setLastChecked('Just now');
        }
      } catch (err) {
        console.error('Failed to retrieve rankings from Supabase:', err);
      } finally {
        setIsRefreshing(false);
      }
    },
    [activeClient?.id]
  );

  // Client switching: clear old client rankings, drawer, and load new client
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (
      activeClient?.id &&
      lastClientIdRef.current &&
      lastClientIdRef.current !== activeClient.id
    ) {
      lastClientIdRef.current = activeClient.id;
      setRankings([]);
      setSelectedRow(null);
      setDrawerOpen(false);
      fetchRankings(activeClient.id);
    }
  }, [activeClient?.id, fetchRankings]);

  // Active filter count calculation
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.position !== 'all') count++;
    if (filters.movement !== 'all') count++;
    if (filters.cluster !== 'all') count++;
    if (filters.intent !== 'all') count++;
    if (filters.lastChecked !== 'all') count++;
    if (kpiFilter !== 'all') count++;
    if (distributionFilter !== null) count++;
    return count;
  }, [filters, kpiFilter, distributionFilter]);

  // Handle KPI Tile filter click
  const handleKpiFilterChange = (filter: KpiRankFilter) => {
    setKpiFilter(filter);
    setCurrentPage(1);

    if (filter === 'all') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'all', movement: 'all' }));
    } else if (filter === 'top-3') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'top-3', movement: 'all' }));
    } else if (filter === 'top-10') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'top-10', movement: 'all' }));
    } else if (filter === 'top-20') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'top-20', movement: 'all' }));
    } else if (filter === 'improved') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, movement: 'improved', position: 'all' }));
    } else if (filter === 'declined') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, movement: 'declined', position: 'all' }));
    } else if (filter === 'new') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, movement: 'new', position: 'all' }));
    } else if (filter === 'dropped-out') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, movement: 'dropped_out', position: 'all' }));
    }
  };

  // Handle Distribution bucket filter click
  const handleDistributionFilterChange = (bucketKey: string) => {
    const nextBucket = distributionFilter === bucketKey ? null : bucketKey;
    setDistributionFilter(nextBucket);
    setCurrentPage(1);

    if (!nextBucket) {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'all' }));
      return;
    }

    if (nextBucket === 'top-3') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'top-3' }));
    } else if (nextBucket === '4-10') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'top-10' }));
    } else if (nextBucket === '11-20') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'top-20' }));
    } else if (nextBucket === '21-50') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: '21-50' }));
    } else if (nextBucket === '51-100') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: '51-100' }));
    } else if (nextBucket === 'not-ranking') {
      setFilters((prev: RankingsFilterState) => ({ ...prev, position: 'not-ranking' }));
    }
  };

  // Sort handler
  const handleSort = (field: RankingSortField) => {
    if (sortField === field) {
      setSortOrder((prev: SortOrder) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      // For position/rankings, asc is 1 -> 100 (best first)
      setSortOrder('asc');
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setKpiFilter('all');
    setDistributionFilter(null);
    setCurrentPage(1);
  };

  // Row selection for drawer
  const handleRowClick = (ranking: RankingItem) => {
    setSelectedRow(ranking);
    setDrawerOpen(true);
  };

  // Ask SEO Manager Why handler
  const handleAskManagerWhy = (keyword: string, from?: number | null, to?: number | null) => {
    let prompt = `Analyze ranking movement for '${keyword}'.`;
    if (from && to) {
      if (from > to) {
        prompt = `Why did '${keyword}' improve from #${from} to #${to}?`;
      } else {
        prompt = `Why did '${keyword}' drop from #${from} to #${to}?`;
      }
    }
    router.push(`/manager?q=${encodeURIComponent(prompt)}`);
  };

  // Create Task handler
  const handleCreateTask = (item: RankingItem) => {
    showToast({
      title: 'Task Queued',
      description: `Task created to audit '${item.keyword}'.`,
      type: 'success',
    });
  };

  // Drawer cluster click
  const handleDrawerFilterCluster = (clusterName: string) => {
    setFilters((prev: RankingsFilterState) => ({ ...prev, cluster: clusterName }));
    setCurrentPage(1);
  };

  const handleRefreshComplete = (status: "completed" | "partial" | "failed" | "no-data") => {
    if (status === "completed" || status === "partial") {
      fetchRankings(activeClient?.id);
      setLastChecked("Just now");
    }
  };

  // Calculate dynamic KPIs from state data if not supplied
  const calculatedKpis = React.useMemo(() => {
    if (initialKpis) return initialKpis;
    const tracked = rankings.length;
    let top3 = 0, top10 = 0, top20 = 0, improved = 0, declined = 0, newCount = 0, droppedOut = 0;
    rankings.forEach((r) => {
      if (r.currentPosition !== null && r.currentPosition <= 3) top3++;
      if (r.currentPosition !== null && r.currentPosition <= 10) top10++;
      if (r.currentPosition !== null && r.currentPosition <= 20) top20++;
      if (r.movementType === 'improved') improved++;
      if (r.movementType === 'declined') declined++;
      if (r.movementType === 'new') newCount++;
      if (r.movementType === 'dropped_out') droppedOut++;
    });
    return { tracked, top3, top10, top20, improved, declined, newCount, droppedOut };
  }, [rankings, initialKpis]);

  // Calculate dynamic Distribution from state data if not supplied
  const calculatedDistribution = React.useMemo(() => {
    if (initialDistribution) return initialDistribution;
    let top3 = 0, pos4_10 = 0, pos11_20 = 0, pos21_50 = 0, pos51_100 = 0, notRanking = 0;
    rankings.forEach((r) => {
      if (r.currentPosition === null) notRanking++;
      else if (r.currentPosition <= 3) top3++;
      else if (r.currentPosition <= 10) pos4_10++;
      else if (r.currentPosition <= 20) pos11_20++;
      else if (r.currentPosition <= 50) pos21_50++;
      else if (r.currentPosition <= 100) pos51_100++;
      else notRanking++;
    });
    return [
      { id: 'top-3', label: 'Top 3', count: top3, rangeLabel: 'Pos 1–3', colorClass: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-900', barColor: '#2563eb' },
      { id: '4-10', label: '4–10', count: pos4_10, rangeLabel: 'Pos 4–10', colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-900', barColor: '#4f46e5' },
      { id: '11-20', label: '11–20', count: pos11_20, rangeLabel: 'Pos 11–20', colorClass: 'text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/60 dark:border-purple-900', barColor: '#7c3aed' },
      { id: '21-50', label: '21–50', count: pos21_50, rangeLabel: 'Pos 21–50', colorClass: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-900', barColor: '#d97706' },
      { id: '51-100', label: '51–100', count: pos51_100, rangeLabel: 'Pos 51–100', colorClass: 'text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-300 dark:bg-orange-950/60 dark:border-orange-900', barColor: '#ea580c' },
      { id: 'not-ranking', label: 'Not Ranking', count: notRanking, rangeLabel: '> 100', colorClass: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700', barColor: '#64748b' },
    ];
  }, [rankings, initialDistribution]);

  // Filtered & Sorted records
  const filteredAndSortedRankings = React.useMemo(() => {
    if (simulationState === 'empty') return [];

    let result = [...rankings];

    // 1. Search filter (keyword, rankingUrl, cluster)
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (r) =>
          r.keyword.toLowerCase().includes(q) ||
          r.cluster.toLowerCase().includes(q) ||
          (r.rankingUrl && r.rankingUrl.toLowerCase().includes(q))
      );
    }

    // 2. Position filter
    if (filters.position !== 'all') {
      if (filters.position === 'top-3') {
        result = result.filter((r) => r.currentPosition !== null && r.currentPosition <= 3);
      } else if (filters.position === 'top-10') {
        result = result.filter((r) => r.currentPosition !== null && r.currentPosition <= 10);
      } else if (filters.position === 'top-20') {
        result = result.filter((r) => r.currentPosition !== null && r.currentPosition <= 20);
      } else if (filters.position === '21-50') {
        result = result.filter(
          (r) => r.currentPosition !== null && r.currentPosition >= 21 && r.currentPosition <= 50
        );
      } else if (filters.position === '51-100') {
        result = result.filter(
          (r) => r.currentPosition !== null && r.currentPosition >= 51 && r.currentPosition <= 100
        );
      } else if (filters.position === 'not-ranking') {
        result = result.filter((r) => r.currentPosition === null || r.movementType === 'not_ranking');
      }
    }

    // 3. Movement filter
    if (filters.movement !== 'all') {
      result = result.filter((r) => r.movementType === filters.movement);
    }

    // 4. Cluster filter
    if (filters.cluster !== 'all') {
      result = result.filter((r) => r.cluster === filters.cluster);
    }

    // 5. Intent filter
    if (filters.intent !== 'all') {
      result = result.filter((r) => r.intent === filters.intent);
    }

    // 6. Last Checked filter
    if (filters.lastChecked !== 'all') {
      if (filters.lastChecked === 'today') {
        result = result.filter(
          (r) =>
            r.lastCheckedCategory === 'today' ||
            r.lastCheckedAt.toLowerCase().includes('today') ||
            r.lastCheckedAt.toLowerCase().includes('just')
        );
      } else if (filters.lastChecked === 'yesterday') {
        result = result.filter(
          (r) =>
            r.lastCheckedCategory === 'yesterday' ||
            r.lastCheckedAt.toLowerCase().includes('yesterday')
        );
      } else if (filters.lastChecked === 'last_7_days') {
        result = result.filter(
          (r) =>
            r.lastCheckedCategory === 'today' ||
            r.lastCheckedCategory === 'yesterday' ||
            r.lastCheckedCategory === 'last_7_days'
        );
      } else if (filters.lastChecked === 'older') {
        result = result.filter((r) => r.lastCheckedCategory === 'older');
      }
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'keyword':
          comparison = a.keyword.localeCompare(b.keyword);
          break;

        case 'current': {
          const posA = a.currentPosition ?? 9999;
          const posB = b.currentPosition ?? 9999;
          comparison = posA - posB;
          break;
        }

        case 'previous': {
          const prevA = a.previousPosition ?? 9999;
          const prevB = b.previousPosition ?? 9999;
          comparison = prevA - prevB;
          break;
        }

        case 'change': {
          const scoreA =
            a.movementType === 'new'
              ? 500
              : a.movementType === 'dropped_out'
              ? -500
              : (a.change ?? 0);
          const scoreB =
            b.movementType === 'new'
              ? 500
              : b.movementType === 'dropped_out'
              ? -500
              : (b.change ?? 0);
          comparison = scoreB - scoreA;
          break;
        }

        case 'bestPosition': {
          const bestA = a.bestPosition ?? 9999;
          const bestB = b.bestPosition ?? 9999;
          comparison = bestA - bestB;
          break;
        }

        case 'lastChecked':
          comparison = a.lastCheckedAt.localeCompare(b.lastCheckedAt);
          break;

        default:
          comparison = 0;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [rankings, filters, sortField, sortOrder, simulationState]);

  // Pagination calculation
  const totalItems = filteredAndSortedRankings.length;
  const paginatedRankings = React.useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAndSortedRankings.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedRankings, currentPage, pageSize]);

  return (
    <div className="space-y-6 pb-16">
      
      {/* SECTION 1: HEADER */}
      <RankingsHeader
        clientName={clientName}
        lastChecked={lastChecked}
        onOpenRefresh={() => setRefreshDialogOpen(true)}
        isRefreshing={isRefreshing}
        simulationState={simulationState}
        onSimulationStateChange={setSimulationState}
      />

      {/* ERROR STATE */}
      {simulationState === 'error' ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-rose-800/40 bg-rose-950/20 px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-900/50 text-rose-400 mb-3 ring-8 ring-rose-950/50">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-rose-200">Unable to load ranking data</h3>
          <p className="mt-1 max-w-sm text-xs text-rose-300/70">
            There was a problem querying SERP ranking snapshots for this workspace. Check your internet connection or retry.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSimulationState('normal')}
            className="mt-4 gap-2 text-xs border-rose-800 text-rose-200 hover:bg-rose-900/40"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Loading
          </Button>
        </div>
      ) : simulationState === 'empty' || rankings.length === 0 ? (
        /* ZERO-DATA EMPTY STATE */
        <RankingsEmptyState onRefreshClick={() => setRefreshDialogOpen(true)} />
      ) : (
        <>
          {/* SECTION 2: KPI SUMMARY TILES */}
          <RankingsKpis
            kpis={calculatedKpis}
            activeFilter={kpiFilter}
            onFilterChange={handleKpiFilterChange}
            isLoading={simulationState === 'loading'}
          />

          {/* SECTION 3: RANKING DISTRIBUTION */}
          <RankingDistribution
            distribution={calculatedDistribution}
            activeBucket={distributionFilter}
            onSelectBucket={handleDistributionFilterChange}
          />

          {/* SECTION 4: TOOLBAR & ACTIVE FILTERS */}
          <RankingsToolbar
            filters={filters}
            onFilterChange={(newFilters: RankingsFilterState) => {
              setFilters(newFilters);
              setCurrentPage(1);
            }}
            onResetFilters={handleResetFilters}
            columnVisibility={columns}
            onToggleColumn={(col: keyof RankingsColumnVisibilityState) =>
              setColumns((prev: RankingsColumnVisibilityState) => ({ ...prev, [col]: !prev[col] }))
            }
            activeFilterCount={activeFilterCount}
            totalFilteredCount={totalItems}
          />

          {/* SECTION 5: MAIN RANKINGS TABLE & PAGINATION */}
          <RankingsTable
            items={paginatedRankings}
            totalItems={totalItems}
            columns={columns}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={handleSort}
            onRowClick={handleRowClick}
            onAskManagerWhy={handleAskManagerWhy}
            onCreateTask={handleCreateTask}
            onResetFilters={handleResetFilters}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize: number) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            isLoading={simulationState === 'loading'}
          />
        </>
      )}

      {/* SECTION 7: KEYWORD RANKING DETAIL DRAWER */}
      <RankingDetailDrawer
        ranking={selectedRow}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onFilterCluster={handleDrawerFilterCluster}
      />

      {/* SECTION 12: REFRESH RANKINGS DIALOG */}
      <RefreshRankingsDialog
        open={refreshDialogOpen}
        onClose={() => setRefreshDialogOpen(false)}
        onRefreshComplete={handleRefreshComplete}
        clientId={activeClient?.id}
        clientName={clientName}
        totalTrackedCount={rankings.length}
        selectedKeyword={selectedRow?.keyword}
      />

    </div>
  );
}
