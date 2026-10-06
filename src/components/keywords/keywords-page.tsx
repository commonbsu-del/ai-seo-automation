"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { MOCK_CLIENT_WORKSPACES } from "@/data/mock-clients";
import {
  MOCK_KEYWORDS,
  WEXLEY_KEYWORD_KPIS,
  type KeywordItem,
  type OpportunityLevel,
} from "@/data/mock-keywords";
import { KeywordsHeader } from "./keywords-header";
import { KeywordsKpis, type KpiFilterType } from "./keywords-kpis";
import {
  KeywordsToolbar,
  type FilterState,
  type ColumnVisibilityState,
} from "./keywords-toolbar";
import { KeywordsTable, type SortField, type SortOrder } from "./keywords-table";
import { KeywordDetailDrawer } from "./keyword-detail-drawer";
import { KeywordResearchSheet } from "./keyword-research-sheet";
import { KeywordEmptyState } from "./keyword-empty-state";
import { KeywordClustersView } from "./keyword-clusters-view";

const INITIAL_FILTERS: FilterState = {
  search: "",
  intent: "all",
  cluster: "all",
  volume: "all",
  difficulty: "all",
  position: "all",
  opportunity: "all",
};

const INITIAL_COLUMNS: ColumnVisibilityState = {
  keyword: true,
  volume: true,
  difficulty: true,
  cpc: true,
  intent: true,
  cluster: true,
  position: true,
  change: true,
  rankingUrl: true,
  opportunity: true,
  lastAnalyzed: true,
  actions: true,
};

import { useActiveClient } from "@/contexts/client-context";

interface KeywordsPageContentProps {
  initialKeywords?: KeywordItem[];
  initialKpis?: typeof WEXLEY_KEYWORD_KPIS;
}

export function KeywordsPageContent({
  initialKeywords,
  initialKpis,
}: KeywordsPageContentProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const baseKeywords = initialKeywords !== undefined ? initialKeywords : MOCK_KEYWORDS;
  const baseKpis = initialKpis || WEXLEY_KEYWORD_KPIS;

  // Active client context
  const clientName = activeClient?.name || "Wexley";
  const clientId = activeClient?.id || "wexley";

  // Review simulation states (Normal, Loading, Empty, Error)
  const [simulationState, setSimulationState] = React.useState<
    "normal" | "loading" | "empty" | "error"
  >("normal");
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // View mode: Keywords or Clusters
  const [viewMode, setViewMode] = React.useState<"keywords" | "clusters">("keywords");

  // Filtering & Sorting
  const [filters, setFilters] = React.useState<FilterState>(INITIAL_FILTERS);
  const [kpiFilter, setKpiFilter] = React.useState<KpiFilterType>("all");
  const [sortField, setSortField] = React.useState<SortField>("opportunity");
  const [sortOrder, setSortOrder] = React.useState<SortOrder>("desc");

  // Columns & Pagination
  const [columns, setColumns] = React.useState<ColumnVisibilityState>(INITIAL_COLUMNS);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);

  // Drawers / Sheets
  const [selectedKeyword, setSelectedKeyword] = React.useState<KeywordItem | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [researchSheetOpen, setResearchSheetOpen] = React.useState(false);

  // Active filter count calculation
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.intent !== "all") count++;
    if (filters.cluster !== "all") count++;
    if (filters.volume !== "all") count++;
    if (filters.difficulty !== "all") count++;
    if (filters.position !== "all") count++;
    if (filters.opportunity !== "all") count++;
    if (kpiFilter !== "all") count++;
    return count;
  }, [filters, kpiFilter]);

  // Handle KPI Click filtering
  const handleSelectKpi = (kpiId: KpiFilterType) => {
    setKpiFilter(kpiId);
    setCurrentPage(1);

    // Sync with corresponding filters for intuitive visual consistency
    if (kpiId === "high-priority") {
      setFilters((prev) => ({ ...prev, opportunity: "high" }));
    } else if (kpiId === "opportunities") {
      setFilters((prev) => ({ ...prev, opportunity: "high" }));
    } else if (kpiId === "not-ranking") {
      setFilters((prev) => ({ ...prev, position: "not-ranking" }));
    } else if (kpiId === "all") {
      setFilters((prev) => ({
        ...prev,
        opportunity: "all",
        position: prev.position === "not-ranking" ? "all" : prev.position,
      }));
    }
  };

  // Handle column toggle
  const handleToggleColumn = (key: keyof ColumnVisibilityState) => {
    if (key === "keyword") return; // Locked
    setColumns((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Handle Sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder(field === "keyword" ? "asc" : "desc");
    }
    setCurrentPage(1);
  };

  // Handle refresh action
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast({
        title: "Keywords Synchronized",
        description: `Refreshed real-time rankings and search volume for ${clientName}.`,
        type: "success",
      });
    }, 600);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setKpiFilter("all");
    setCurrentPage(1);
  };

  // Filter & Sort Pipeline
  const filteredKeywords = React.useMemo(() => {
    if (simulationState === "empty") return [];

    return baseKeywords.filter((item) => {
      // 1. Search filter
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchesKeyword = item.keyword.toLowerCase().includes(q);
        const matchesCluster = item.cluster.toLowerCase().includes(q);
        const matchesRankingUrl = item.rankingUrl?.toLowerCase().includes(q) || false;
        const matchesTargetUrl = item.targetUrl?.toLowerCase().includes(q) || false;
        if (!matchesKeyword && !matchesCluster && !matchesRankingUrl && !matchesTargetUrl) {
          return false;
        }
      }

      // 2. Intent filter
      if (filters.intent !== "all" && item.intent !== filters.intent) {
        return false;
      }

      // 3. Cluster filter
      if (filters.cluster !== "all" && item.cluster !== filters.cluster) {
        return false;
      }

      // 4. Volume filter
      if (filters.volume !== "all") {
        const v = item.searchVolume ?? 0;
        if (filters.volume === "10k+" && v < 10000) return false;
        if (filters.volume === "5k-10k" && (v < 5000 || v >= 10000)) return false;
        if (filters.volume === "1k-5k" && (v < 1000 || v >= 5000)) return false;
        if (filters.volume === "100-1k" && (v < 100 || v >= 1000)) return false;
        if (filters.volume === "under-100" && v >= 100) return false;
      }

      // 5. Difficulty filter
      if (filters.difficulty !== "all") {
        const kd = item.difficulty;
        if (kd === null) return false;
        if (filters.difficulty === "easy" && kd > 20) return false;
        if (filters.difficulty === "moderate" && (kd <= 20 || kd > 40)) return false;
        if (filters.difficulty === "hard" && (kd <= 40 || kd > 60)) return false;
        if (filters.difficulty === "very-hard" && kd <= 60) return false;
      }

      // 6. Position filter
      if (filters.position !== "all") {
        const pos = item.currentPosition;
        if (filters.position === "not-ranking" && pos !== null) return false;
        if (filters.position === "top-3" && (pos === null || pos > 3)) return false;
        if (filters.position === "top-10" && (pos === null || pos > 10)) return false;
        if (filters.position === "top-20" && (pos === null || pos > 20)) return false;
        if (filters.position === "21-50" && (pos === null || pos < 21 || pos > 50)) return false;
        if (filters.position === "51-100" && (pos === null || pos < 51 || pos > 100)) return false;
      }

      // 7. Opportunity filter
      if (filters.opportunity !== "all") {
        if (item.opportunity !== filters.opportunity) return false;
      }

      // 8. KPI Quick Filter
      if (kpiFilter === "opportunities") {
        if (item.opportunity !== "high" && item.opportunity !== "medium") return false;
      } else if (kpiFilter === "ranking") {
        if (item.currentPosition === null) return false;
      } else if (kpiFilter === "not-ranking") {
        if (item.currentPosition !== null) return false;
      } else if (kpiFilter === "high-priority") {
        if (item.opportunity !== "high") return false;
      }

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "keyword":
          comparison = a.keyword.localeCompare(b.keyword);
          break;
        case "volume":
          comparison = (a.searchVolume ?? -1) - (b.searchVolume ?? -1);
          break;
        case "difficulty":
          comparison = (a.difficulty ?? -1) - (b.difficulty ?? -1);
          break;
        case "cpc":
          comparison = (a.cpc ?? -1) - (b.cpc ?? -1);
          break;
        case "position":
          // In ranking: 1 is best, null is worst
          const posA = a.currentPosition ?? 999;
          const posB = b.currentPosition ?? 999;
          comparison = posA - posB;
          break;
        case "opportunity": {
          const oppWeights: Record<OpportunityLevel, number> = {
            high: 3,
            medium: 2,
            low: 1,
            none: 0,
          };
          comparison = oppWeights[a.opportunity] - oppWeights[b.opportunity];
          // Secondary sort by volume
          if (comparison === 0) {
            comparison = (a.searchVolume ?? 0) - (b.searchVolume ?? 0);
          }
          break;
        }
        case "lastAnalyzed":
          comparison = a.lastAnalyzedAt.localeCompare(b.lastAnalyzedAt);
          break;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [filters, kpiFilter, sortField, sortOrder, simulationState]);

  // Paginated slice
  const paginatedKeywords = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredKeywords.slice(start, start + pageSize);
  }, [filteredKeywords, currentPage, pageSize]);

  // Row Click opens Drawer
  const handleRowClick = (keyword: KeywordItem) => {
    setSelectedKeyword(keyword);
    setDrawerOpen(true);
  };

  // Ask SEO Manager
  const handleAskManager = (kw: string) => {
    const prompt = encodeURIComponent(`Analyze the keyword '${kw}'`);
    router.push(`/manager?q=${prompt}`);
  };

  // Create Task
  const handleCreateTask = (keyword: KeywordItem) => {
    showToast({
      title: "Task Created",
      description: `Queued SEO optimization task for "${keyword.keyword}".`,
      type: "success",
    });
  };

  // Cluster filter shortcut
  const handleFilterCluster = (clusterName: string) => {
    setFilters((prev) => ({ ...prev, cluster: clusterName }));
    setViewMode("keywords");
    setDrawerOpen(false);
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* SECTION 1 — PAGE HEADER */}
      <KeywordsHeader
        clientName={clientName}
        lastAnalyzed="Today, 9:40 AM"
        onOpenResearch={() => setResearchSheetOpen(true)}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        simulationState={simulationState}
        onSimulationStateChange={setSimulationState}
      />

      {/* ERROR STATE */}
      {simulationState === "error" ? (
        <div className="rounded-lg border border-red-200 bg-red-50/70 p-6 text-center dark:border-red-900/50 dark:bg-red-950/30">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/60 dark:text-red-400 mb-3">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-red-900 dark:text-red-200">
            Unable to load keyword data
          </h3>
          <p className="mt-1 text-xs text-red-700 dark:text-red-300 max-w-sm mx-auto">
            Failed to connect to the telemetry provider. Please try again or check your workspace connection status.
          </p>
          <div className="mt-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSimulationState("normal")}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Retry
            </Button>
          </div>
        </div>
      ) : simulationState === "empty" || baseKeywords.length === 0 ? (
        /* EMPTY STATE */
        <KeywordEmptyState
          clientName={clientName}
          onResearchClick={() => setResearchSheetOpen(true)}
        />
      ) : (
        <>
          {/* SECTION 2 — KPI SUMMARY */}
          <KeywordsKpis
            kpis={baseKpis}
            activeFilter={kpiFilter}
            onSelectKpi={handleSelectKpi}
          />

          {/* SECTION 3 — TOOLBAR */}
          <KeywordsToolbar
            filters={filters}
            onFilterChange={(f) => {
              setFilters(f);
              setCurrentPage(1);
            }}
            onResetFilters={handleResetFilters}
            columnVisibility={columns}
            onToggleColumn={handleToggleColumn}
            activeFilterCount={activeFilterCount}
            totalFilteredCount={filteredKeywords.length}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />

          {/* SECTION 4 / 7 — MAIN TABLE OR CLUSTERS VIEW */}
          {viewMode === "clusters" ? (
            <KeywordClustersView onSelectCluster={handleFilterCluster} />
          ) : (
            <KeywordsTable
              keywords={paginatedKeywords}
              columns={columns}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              onRowClick={handleRowClick}
              onAskManager={handleAskManager}
              onCreateTask={handleCreateTask}
              onResetFilters={handleResetFilters}
              isLoading={simulationState === "loading"}
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={filteredKeywords.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={(sz) => {
                setPageSize(sz);
                setCurrentPage(1);
              }}
            />
          )}
        </>
      )}

      {/* SECTION 6 — KEYWORD DETAIL DRAWER */}
      <KeywordDetailDrawer
        keyword={selectedKeyword}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSelectKeyword={(kwName) => {
          const found = MOCK_KEYWORDS.find((k) => k.keyword.toLowerCase() === kwName.toLowerCase());
          if (found) {
            setSelectedKeyword(found);
          }
        }}
        onFilterCluster={handleFilterCluster}
      />

      {/* RESEARCH KEYWORDS SIDE SHEET */}
      <KeywordResearchSheet
        open={researchSheetOpen}
        onClose={() => setResearchSheetOpen(false)}
        clientName={clientName}
        onResearchSuccess={(seed, count) => {
          showToast({
            title: "Keywords Imported",
            description: `Imported ${count} new keyword opportunities for "${seed}".`,
            type: "success",
          });
          setFilters((prev) => ({ ...prev, search: seed }));
        }}
      />
    </div>
  );
}
