'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/toast';
import type {
  ProductDetailItem,
  ProductsKPIs,
} from '@/data/mock-products';
import { ProductsHeader } from './products-header';
import { ProductsKpis, type ProductKpiFilter } from './products-kpis';
import {
  ProductsToolbar,
  type ProductsFilterState,
  type ProductsColumnVisibilityState,
} from './products-toolbar';
import {
  ProductsTable,
  type ProductSortField,
  type SortOrder,
} from './products-table';
import { ProductAuditSheet } from './product-audit-sheet';
import { ProductsEmptyState } from './products-empty-state';
import { useActiveClient } from '@/contexts/client-context';

const INITIAL_FILTERS: ProductsFilterState = {
  search: '',
  health: 'all',
  severity: 'all',
  category: 'all',
  position: 'all',
  lastAudit: 'all',
};

const INITIAL_COLUMNS: ProductsColumnVisibilityState = {
  product: true,
  seoHealth: true,
  mainKeyword: true,
  position: true,
  issues: true,
  category: true,
  lastAudit: true,
  searchVolume: false,
  actions: true,
};

export function ProductsPageContent({
  initialProducts,
  initialKpis,
}: {
  initialProducts?: ProductDetailItem[];
  initialKpis?: ProductsKPIs;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const clientName = activeClient?.name || 'Wexley';
  const clientId = activeClient?.id || '';

  const [productList, setProductList] = React.useState<ProductDetailItem[]>(() =>
    initialProducts !== undefined ? initialProducts : []
  );
  const [kpisState, setKpisState] = React.useState<ProductsKPIs | undefined>(initialKpis);
  const [auditingProductId, setAuditingProductId] = React.useState<string | null>(null);

  const [prevInitialProducts, setPrevInitialProducts] = React.useState(initialProducts);
  const [prevInitialKpis, setPrevInitialKpis] = React.useState(initialKpis);

  if (prevInitialProducts !== initialProducts) {
    setPrevInitialProducts(initialProducts);
    setProductList(initialProducts ?? []);
  }
  if (prevInitialKpis !== initialKpis) {
    setPrevInitialKpis(initialKpis);
    setKpisState(initialKpis);
  }

  const kpis: ProductsKPIs = kpisState || {
    total: productList.length,
    healthy: productList.filter((p) => p.healthTier === 'healthy').length,
    needsAttention: productList.filter((p) => p.healthTier === 'needs_attention').length,
    critical: productList.filter((p) => p.healthTier === 'critical').length,
    notAudited: productList.filter((p) => p.healthTier === 'not_audited').length,
  };

  const [lastAudit, setLastAudit] = React.useState('Today, 10:30 AM');

  // Filters & Sorting
  const [filters, setFilters] = React.useState<ProductsFilterState>(INITIAL_FILTERS);
  const [kpiFilter, setKpiFilter] = React.useState<ProductKpiFilter>('all');
  const [sortField, setSortField] = React.useState<ProductSortField>('seoHealth');
  const [sortOrder, setSortOrder] = React.useState<SortOrder>('asc');

  // Columns & Pagination
  const [columns, setColumns] = React.useState<ProductsColumnVisibilityState>(INITIAL_COLUMNS);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);

  // Modal Dialog State
  const [auditModalOpen, setAuditModalOpen] = React.useState(false);

  // Re-fetch products strictly from Supabase
  const fetchProducts = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      try {
        const res = await fetch(`/api/seo/products?clientId=${encodeURIComponent(cid)}&pageSize=100`);
        if (!res.ok) {
          throw new Error('Failed to load products from database.');
        }
        const json = await res.json();
        if (json?.ok && Array.isArray(json.data)) {
          setProductList(json.data);
          if (json.kpis) {
            setKpisState(json.kpis);
          }
          setLastAudit('Just now');
        }
      } catch (err) {
        console.error('Failed to retrieve products from Supabase:', err);
      }
    },
    [activeClient?.id]
  );

  // Client switching: clear stale state and load new client products
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (activeClient?.id && lastClientIdRef.current && lastClientIdRef.current !== activeClient.id) {
      lastClientIdRef.current = activeClient.id;
      setProductList([]);
      setKpisState(undefined);
      fetchProducts(activeClient.id);
    } else if (activeClient?.id && !lastClientIdRef.current) {
      lastClientIdRef.current = activeClient.id;
    }
  }, [activeClient?.id, fetchProducts]);

  // Active filter count
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.health !== 'all') count++;
    if (filters.severity !== 'all') count++;
    if (filters.category !== 'all') count++;
    if (filters.position !== 'all') count++;
    if (filters.lastAudit !== 'all') count++;
    if (kpiFilter !== 'all') count++;
    return count;
  }, [filters, kpiFilter]);

  // Handle KPI Tile filter click
  const handleKpiFilterChange = (filter: ProductKpiFilter) => {
    setKpiFilter(filter);
    setCurrentPage(1);

    if (filter === 'all') {
      setFilters((prev) => ({ ...prev, health: 'all' }));
    } else {
      setFilters((prev) => ({ ...prev, health: filter }));
    }
  };

  // Sort handler
  const handleSort = (field: ProductSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setKpiFilter('all');
    setCurrentPage(1);
  };

  // Single-row Refresh SEO Audit handler
  const handleRefreshAudit = async (item: ProductDetailItem) => {
    if (!clientId) {
      showToast({
        title: 'Error',
        description: 'No active client selected.',
        type: 'error',
      });
      return;
    }

    if (auditingProductId === item.id) return; // Prevent duplicate submission

    setAuditingProductId(item.id);
    showToast({
      title: 'Running product SEO audit…',
      description: `Auditing ${item.title} with SEO-12...`,
      type: 'info',
    });

    const productHandle = item.url ? item.url.replace('/products/', '') : undefined;

    try {
      const res = await fetch('/api/seo/products/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          product_id: item.id,
          product_handle: productHandle,
          product_name: item.title,
          skip_refresh: false,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.ok) {
        const errorMsg =
          json?.error?.message ||
          'Unable to complete product SEO audit. Existing audit data preserved.';
        showToast({
          title: 'Audit Failed',
          description: errorMsg,
          type: 'error',
        });
        return;
      }

      const responseStatus = json.data?.status || 'completed';

      if (responseStatus === 'partial') {
        showToast({
          title: 'Partial Audit Results',
          description: `Product SEO audit completed with partial signals for ${item.title}. Re-fetching catalog.`,
          type: 'warning',
        });
      } else if (responseStatus === 'no-data' || responseStatus === 'no_data') {
        showToast({
          title: 'No New Audit Data',
          description: `No new SEO audit data was returned for ${item.title}. Existing audit data preserved.`,
          type: 'info',
        });
      } else {
        showToast({
          title: 'Audit Complete',
          description: `Successfully refreshed SEO audit for ${item.title}.`,
          type: 'success',
        });
      }

      // Re-fetch from Supabase to guarantee persisted state is authoritative
      await fetchProducts();
    } catch {
      showToast({
        title: 'Audit Failed',
        description: 'Network error communicating with the SEO audit service. Existing audit state preserved.',
        type: 'error',
      });
    } finally {
      setAuditingProductId(null);
    }
  };

  const handleAskManager = (item: ProductDetailItem) => {
    const prompt = encodeURIComponent(
      `Analyze Product SEO for ${item.title}. Why is its health score ${item.seoHealth ?? 'unscored'}?`
    );
    router.push(`/manager?q=${prompt}`);
  };

  const handleCreateTask = (item: ProductDetailItem) => {
    showToast({
      title: 'Task Created',
      description: `Optimization task created for ${item.title}.`,
      type: 'success',
    });
  };

  const handleAuditComplete = () => {
    setLastAudit('Just now');
    fetchProducts();
  };

  // Filtered & Sorted products
  const filteredAndSortedProducts = React.useMemo(() => {
    let result = [...productList];

    // 1. Search filter
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.url.toLowerCase().includes(q) ||
          (p.mainKeyword && p.mainKeyword.toLowerCase().includes(q))
      );
    }

    // 2. SEO Health filter
    if (filters.health !== 'all') {
      result = result.filter((p) => p.healthTier === filters.health);
    }

    // 3. Issue Severity filter
    if (filters.severity !== 'all') {
      if (filters.severity === 'critical') {
        result = result.filter((p) => p.criticalIssueCount > 0);
      } else if (filters.severity === 'high') {
        result = result.filter((p) => p.highIssueCount > 0);
      } else if (filters.severity === 'medium') {
        result = result.filter((p) => p.issues.some((i) => i.severity === 'medium'));
      } else if (filters.severity === 'low') {
        result = result.filter((p) => p.issues.some((i) => i.severity === 'low'));
      } else if (filters.severity === 'no_issues') {
        result = result.filter((p) => p.issueCount === 0 && p.seoHealth !== null);
      }
    }

    // 4. Category filter
    if (filters.category !== 'all') {
      result = result.filter((p) => p.category === filters.category);
    }

    // 5. Position filter
    if (filters.position !== 'all') {
      if (filters.position === 'top-3') {
        result = result.filter((p) => p.currentPosition !== null && p.currentPosition <= 3);
      } else if (filters.position === 'top-10') {
        result = result.filter((p) => p.currentPosition !== null && p.currentPosition <= 10);
      } else if (filters.position === 'top-20') {
        result = result.filter((p) => p.currentPosition !== null && p.currentPosition <= 20);
      } else if (filters.position === '21-50') {
        result = result.filter(
          (p) => p.currentPosition !== null && p.currentPosition >= 21 && p.currentPosition <= 50
        );
      } else if (filters.position === '51-100') {
        result = result.filter(
          (p) => p.currentPosition !== null && p.currentPosition >= 51 && p.currentPosition <= 100
        );
      } else if (filters.position === 'not-ranking') {
        result = result.filter((p) => p.currentPosition === null);
      }
    }

    // 6. Last Audit filter
    if (filters.lastAudit !== 'all') {
      if (filters.lastAudit === 'today') {
        result = result.filter((p) => p.lastAuditedCategory === 'today');
      } else if (filters.lastAudit === 'last_7_days') {
        result = result.filter(
          (p) => p.lastAuditedCategory === 'today' || p.lastAuditedCategory === 'last_7_days'
        );
      } else if (filters.lastAudit === 'last_30_days') {
        result = result.filter(
          (p) =>
            p.lastAuditedCategory === 'today' ||
            p.lastAuditedCategory === 'last_7_days' ||
            p.lastAuditedCategory === 'last_30_days'
        );
      } else if (filters.lastAudit === 'older') {
        result = result.filter((p) => p.lastAuditedCategory === 'older');
      } else if (filters.lastAudit === 'never') {
        result = result.filter((p) => p.lastAuditedCategory === 'never');
      }
    }

    // Default sorting puts Critical -> Needs Attention -> Not Audited -> Healthy
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'product':
          comparison = a.title.localeCompare(b.title);
          break;

        case 'seoHealth': {
          const tierRank = (p: ProductDetailItem) => {
            if (p.healthTier === 'critical') return 0;
            if (p.healthTier === 'needs_attention') return 1;
            if (p.healthTier === 'not_audited') return 2;
            return 3;
          };
          const tA = tierRank(a);
          const tB = tierRank(b);

          if (tA !== tB) {
            comparison = tA - tB;
          } else {
            const scoreA = a.seoHealth ?? 999;
            const scoreB = b.seoHealth ?? 999;
            comparison = scoreA - scoreB;
          }
          break;
        }

        case 'position': {
          const posA = a.currentPosition ?? 999;
          const posB = b.currentPosition ?? 999;
          comparison = posA - posB;
          break;
        }

        case 'issues':
          comparison = b.issueCount - a.issueCount;
          break;

        case 'lastAudit': {
          const catRank = (p: ProductDetailItem) => {
            if (p.lastAuditedCategory === 'today') return 0;
            if (p.lastAuditedCategory === 'yesterday') return 1;
            if (p.lastAuditedCategory === 'last_7_days') return 2;
            if (p.lastAuditedCategory === 'last_30_days') return 3;
            if (p.lastAuditedCategory === 'older') return 4;
            return 5;
          };
          comparison = catRank(a) - catRank(b);
          break;
        }

        default:
          comparison = 0;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [productList, filters, sortField, sortOrder]);

  // Paginated slice
  const totalItems = filteredAndSortedProducts.length;
  const paginatedProducts = React.useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAndSortedProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedProducts, currentPage, pageSize]);

  return (
    <div className="space-y-4 max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      {/* 1. COMPACT HEADER */}
      <ProductsHeader
        clientName={clientName}
        lastAudit={lastAudit}
        onOpenAudit={() => setAuditModalOpen(true)}
      />

      {/* 2. COMPACT PRODUCT HEALTH SUMMARY STRIP */}
      <ProductsKpis
        kpis={kpis}
        activeFilter={kpiFilter}
        onFilterChange={handleKpiFilterChange}
      />

      {/* 3. OPTIONAL ATTENTION BAR */}
      {kpis.critical > 0 && kpiFilter !== 'critical' && filters.health !== 'critical' && (
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 text-xs text-rose-300">
          <div className="flex items-center gap-2">
            <span className="flex h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>
              <strong className="font-semibold text-rose-200">{kpis.critical} products</strong> need urgent attention
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleKpiFilterChange('critical')}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-400 hover:text-rose-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            View critical products &rarr;
          </button>
        </div>
      )}

      {/* 4. UNIFIED HORIZONTAL TOOLBAR */}
      <ProductsToolbar
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setKpiFilter(newFilters.health);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
        columnVisibility={columns}
        onToggleColumn={(col) =>
          setColumns((prev) => ({ ...prev, [col]: !prev[col] }))
        }
        activeFilterCount={activeFilterCount}
        totalFilteredCount={totalItems}
      />

      {/* 5. PRODUCT TABLE OR ZERO-DATA STATE */}
      {productList.length === 0 ? (
        <ProductsEmptyState />
      ) : (
        <ProductsTable
          items={paginatedProducts}
          columns={columns}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          onRefreshAudit={handleRefreshAudit}
          onAskManager={handleAskManager}
          onCreateTask={handleCreateTask}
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
      )}

      {/* RUN PRODUCT AUDIT SHEET */}
      <ProductAuditSheet
        open={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        onAuditComplete={handleAuditComplete}
        products={productList}
        totalProductsCount={kpis.total}
      />
    </div>
  );
}
