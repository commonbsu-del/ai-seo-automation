'use client';

import React from 'react';
import Link from 'next/link';
import { ProductDetailHeader } from './product-detail-header';
import { ProductSummary } from './product-summary';
import { ProductOverviewTab } from './product-overview-tab';
import { ProductSeoTab } from './product-seo-tab';
import { ProductKeywordsTab } from './product-keywords-tab';
import { ProductImagesTab } from './product-images-tab';
import { ProductLinksTab } from './product-links-tab';
import { ProductIssuesTab } from './product-issues-tab';
import { ProductHistoryTab } from './product-history-tab';
import { 
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from '@/components/ui/tabs';
import { 
  AlertCircle, 
  PlusCircle, 
  ArrowLeft,
  CheckCircle2,
  Loader2,
  X,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { useActiveClient } from '@/contexts/client-context';
import type { ProductDetailItem, ProductIssueItem } from '@/data/mock-products';

interface ProductDetailPageContentProps {
  productId: string;
  initialProduct?: ProductDetailItem | null;
}

export function ProductDetailPageContent({
  productId,
  initialProduct,
}: ProductDetailPageContentProps) {
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  // Load product detail strictly from Supabase initial prop
  const [productDetail, setProductDetail] = React.useState<ProductDetailItem | null>(() =>
    initialProduct !== undefined ? initialProduct : null
  );

  const [activeTab, setActiveTab] = React.useState('overview');
  const [isAuditing, setIsAuditing] = React.useState(false);
  const [activeTaskIssue, setActiveTaskIssue] = React.useState<ProductIssueItem | null>(null);
  const [taskSuccessToast, setTaskSuccessToast] = React.useState<string | null>(null);

  // Issues state locally modifiable for interactive review
  const [resolvedIssueIds, setResolvedIssueIds] = React.useState<Record<string, boolean>>({});

  const [prevInitialProduct, setPrevInitialProduct] = React.useState(initialProduct);
  if (prevInitialProduct !== initialProduct) {
    setPrevInitialProduct(initialProduct);
    setProductDetail(initialProduct ?? null);
  }

  // Re-fetch product detail strictly from Supabase
  const fetchProductDetail = React.useCallback(
    async (targetClientId?: string) => {
      const cid = targetClientId || activeClient?.id;
      if (!cid) return;

      try {
        const res = await fetch(
          `/api/seo/products?clientId=${encodeURIComponent(cid)}&productId=${encodeURIComponent(productId)}`
        );
        if (res.ok) {
          const json = await res.json();
          if (json?.ok && json.data) {
            setProductDetail(json.data);
          }
        } else if (res.status === 404) {
          setProductDetail(null);
        }
      } catch (err) {
        console.error('Failed to reload product detail from Supabase:', err);
      }
    },
    [activeClient?.id, productId]
  );

  // Client switching: re-fetch product detail for new client
  const lastClientIdRef = React.useRef<string | null>(activeClient?.id || null);
  React.useEffect(() => {
    if (activeClient?.id && lastClientIdRef.current && lastClientIdRef.current !== activeClient.id) {
      lastClientIdRef.current = activeClient.id;
      setProductDetail(null);
      fetchProductDetail(activeClient.id);
    } else if (activeClient?.id && !lastClientIdRef.current) {
      lastClientIdRef.current = activeClient.id;
    }
  }, [activeClient?.id, fetchProductDetail]);

  const localIssues = React.useMemo(() => {
    if (!productDetail) return [];
    return productDetail.issues.map((issue) => ({
      ...issue,
      status: (resolvedIssueIds[issue.id] !== undefined
        ? resolvedIssueIds[issue.id]
          ? 'resolved'
          : 'open'
        : issue.status) as 'open' | 'resolved',
    }));
  }, [productDetail, resolvedIssueIds]);

  const handleToggleResolve = (issueId: string) => {
    setResolvedIssueIds((prev) => ({
      ...prev,
      [issueId]: !prev[issueId],
    }));
  };

  const handleCreateTask = (issue: ProductIssueItem) => {
    setActiveTaskIssue(issue);
  };

  const handleConfirmTask = () => {
    if (activeTaskIssue) {
      setTaskSuccessToast(`Task created for: "${activeTaskIssue.title}"`);
      setActiveTaskIssue(null);
      setTimeout(() => setTaskSuccessToast(null), 4000);
    }
  };

  // Run or Refresh SEO Audit for the exact current product
  const handleRefreshAudit = async () => {
    if (!activeClient?.id) {
      showToast({
        title: 'Error',
        description: 'No active client selected.',
        type: 'error',
      });
      return;
    }

    if (!productDetail) return;
    if (isAuditing) return; // Prevent duplicate submission

    setIsAuditing(true);
    showToast({
      title: 'Running product SEO audit…',
      description: `Targeting ${productDetail.title} with SEO-12...`,
      type: 'info',
    });

    const productHandle = productDetail.url ? productDetail.url.replace('/products/', '') : undefined;

    try {
      const res = await fetch('/api/seo/products/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          product_id: productDetail.id,
          product_handle: productHandle,
          product_name: productDetail.title,
          skip_refresh: false,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.ok) {
        const errorMsg =
          json?.error?.message ||
          'Unable to complete product SEO audit. Existing audit state preserved.';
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
          description: `Product SEO audit completed with partial signals for ${productDetail.title}.`,
          type: 'warning',
        });
      } else if (responseStatus === 'no-data' || responseStatus === 'no_data') {
        showToast({
          title: 'No New Audit Data',
          description: `No new SEO audit data was returned for ${productDetail.title}. Existing audit data preserved.`,
          type: 'info',
        });
      } else {
        showToast({
          title: 'Audit Complete',
          description: `Successfully refreshed SEO audit for ${productDetail.title}.`,
          type: 'success',
        });
      }

      // Supabase remains authoritative: re-fetch latest persisted data
      await fetchProductDetail();
    } catch {
      showToast({
        title: 'Audit Failed',
        description: 'Network error connecting to SEO audit service. Existing audit state preserved.',
        type: 'error',
      });
    } finally {
      setIsAuditing(false);
    }
  };

  if (!productDetail) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-12 text-center">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-white mb-1">Product Not Found</h2>
          <p className="text-xs text-[#8e9aa8] max-w-md mx-auto mb-6">
            No product SEO record found matching &quot;{productId}&quot; for the active client workspace. Please verify the URL or select a valid product from the catalogue.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  // Merged product detail with local issues state
  const mergedProduct = {
    ...productDetail,
    issues: localIssues,
    issueCount: localIssues.filter((i) => i.status !== 'resolved').length,
  };

  // Not Audited state
  const isNotAudited = mergedProduct.seoHealth === null;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {taskSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#16202f] border border-sky-500/30 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium">{taskSuccessToast}</span>
          <button
            onClick={() => setTaskSuccessToast(null)}
            className="text-[#8e9aa8] hover:text-white ml-2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <ProductDetailHeader
        product={mergedProduct}
        onRefreshAudit={handleRefreshAudit}
        isAuditing={isAuditing}
      />

      {/* If Not Audited: Banner */}
      {isNotAudited && (
        <div className="p-5 bg-[#161c27] border border-[#232c3d] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">This product has not been audited yet</h4>
              <p className="text-[11px] text-[#8e9aa8]">
                Run an automated audit to crawl on-page metadata, image alt tags, indexability, and internal links.
              </p>
            </div>
          </div>
          <button
            onClick={handleRefreshAudit}
            disabled={isAuditing}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition whitespace-nowrap shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            {isAuditing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Running product SEO audit…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Run Product Audit</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Summary Row */}
      <ProductSummary product={mergedProduct} />

      {/* Tabs Container */}
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="border-b border-[#1e2532] overflow-x-auto pb-1">
          <TabsList className="bg-[#12161f] border border-[#1e2532] p-1 rounded-xl inline-flex min-w-max">
            <TabsTrigger value="overview" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="seo" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              SEO
            </TabsTrigger>
            <TabsTrigger value="keywords" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              Keywords ({mergedProduct.keywords.length})
            </TabsTrigger>
            <TabsTrigger value="images" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              Images ({mergedProduct.images.length})
            </TabsTrigger>
            <TabsTrigger value="internal-links" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              Internal Links ({mergedProduct.internalLinks.length})
            </TabsTrigger>
            <TabsTrigger value="issues" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              Issues ({mergedProduct.issues.filter((i) => !i.status || i.status === 'open').length})
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs px-3.5 py-1.5 data-[state=active]:bg-[#1e2838] data-[state=active]:text-white">
              History ({mergedProduct.auditHistory.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Overview */}
        <TabsContent value="overview">
          <ProductOverviewTab
            product={mergedProduct}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onCreateTask={handleCreateTask}
          />
        </TabsContent>

        {/* Tab 2: SEO */}
        <TabsContent value="seo">
          <ProductSeoTab product={mergedProduct} />
        </TabsContent>

        {/* Tab 3: Keywords */}
        <TabsContent value="keywords">
          <ProductKeywordsTab product={mergedProduct} />
        </TabsContent>

        {/* Tab 4: Images */}
        <TabsContent value="images">
          <ProductImagesTab
            product={mergedProduct}
            onCreateTask={handleCreateTask}
          />
        </TabsContent>

        {/* Tab 5: Internal Links */}
        <TabsContent value="internal-links">
          <ProductLinksTab
            product={mergedProduct}
            onCreateTask={handleCreateTask}
          />
        </TabsContent>

        {/* Tab 6: Issues */}
        <TabsContent value="issues">
          <ProductIssuesTab
            product={mergedProduct}
            onCreateTask={handleCreateTask}
            onToggleResolve={handleToggleResolve}
          />
        </TabsContent>

        {/* Tab 7: History */}
        <TabsContent value="history">
          <ProductHistoryTab product={mergedProduct} />
        </TabsContent>
      </Tabs>

      {/* Create Task Modal */}
      {activeTaskIssue && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#12161f] border border-[#1e2532] rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#1e2532] pb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-sky-400" />
                Create SEO Optimization Task
              </h3>
              <button
                onClick={() => setActiveTaskIssue(null)}
                className="text-[#8e9aa8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#8e9aa8] font-medium mb-1">Task Title</label>
                <input
                  type="text"
                  readOnly
                  value={`Fix: ${activeTaskIssue.title}`}
                  className="w-full bg-[#161c27] border border-[#1f2838] rounded-lg px-3 py-2 text-white font-medium focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8e9aa8] font-medium mb-1">Priority</label>
                  <input
                    type="text"
                    readOnly
                    value={activeTaskIssue.severity}
                    className="w-full bg-[#161c27] border border-[#1f2838] rounded-lg px-3 py-2 text-amber-400 font-bold focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[#8e9aa8] font-medium mb-1">Related Product</label>
                  <input
                    type="text"
                    readOnly
                    value={mergedProduct.title}
                    className="w-full bg-[#161c27] border border-[#1f2838] rounded-lg px-3 py-2 text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#8e9aa8] font-medium mb-1">Description / Recommendation</label>
                <textarea
                  readOnly
                  rows={3}
                  value={activeTaskIssue.recommendation || activeTaskIssue.impact}
                  className="w-full bg-[#161c27] border border-[#1f2838] rounded-lg p-3 text-[#cbd5e1] leading-relaxed resize-none focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1e2532]">
              <button
                onClick={() => setActiveTaskIssue(null)}
                className="px-3.5 py-1.5 text-xs font-medium text-[#8e9aa8] hover:text-white bg-[#161c27] rounded-lg transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmTask}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition shadow-xs cursor-pointer"
              >
                Confirm & Create Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
