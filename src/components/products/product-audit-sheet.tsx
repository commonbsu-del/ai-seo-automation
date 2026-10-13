'use client';

import * as React from 'react';
import {
  X,
  Sparkles,
  Loader2,
  AlertCircle,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useActiveClient } from '@/contexts/client-context';
import type { ProductDetailItem } from '@/data/mock-products';

import { useJobPoller } from '@/hooks/use-job-poller';
import { JobStatusIndicator } from '@/components/jobs/job-status-indicator';

export interface ProductAuditSheetProps {
  open: boolean;
  onClose: () => void;
  onAuditComplete?: () => void;
  product?: ProductDetailItem | null;
  products?: ProductDetailItem[];
  totalProductsCount?: number;
}

export function ProductAuditSheet({
  open,
  onClose,
  onAuditComplete,
  product,
  products = [],
  totalProductsCount,
}: ProductAuditSheetProps) {
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  // If a target product was passed, use it; otherwise allow user to select from products list
  const [selectedProductId, setSelectedProductId] = React.useState<string>(
    product?.id || (products.length > 0 ? products[0].id : '')
  );
  const [searchFilter, setSearchFilter] = React.useState('');

  const targetProduct = React.useMemo(() => {
    if (product) return product;
    return products.find((p) => p.id === selectedProductId) || products[0] || null;
  }, [product, products, selectedProductId]);

  // Asynchronous Job Poller with recovery and authoritative reload on completion
  const {
    status: jobStatus,
    jobData,
    errorMessage: jobError,
    startJob,
    checkActiveJob,
    resetJob,
  } = useJobPoller({
    clientId: activeClient?.id,
    pollIntervalMs: 3000,
    onCompleted: () => {
      showToast({
        title: 'Audit Complete',
        description: `Successfully audited Product SEO for ${targetProduct?.title || 'product'}.`,
        type: 'success',
      });
      // Supabase is authoritative: re-fetch latest persisted data
      onAuditComplete?.();
    },
    onFailed: (job) => {
      showToast({
        title: 'Audit Failed',
        description: job.error_message || 'The SEO audit service was unable to complete the request. Existing product data preserved.',
        type: 'error',
      });
    },
  });

  const isJobActive = jobStatus === 'queued' || jobStatus === 'running';

  // Check for active job on mount / open (Browser Refresh Recovery)
  React.useEffect(() => {
    if (open && activeClient?.id && targetProduct?.id) {
      checkActiveJob('product_seo_refresh', 'product_id', targetProduct.id);
    }
  }, [open, activeClient?.id, targetProduct?.id, checkActiveJob]);

  const handleClose = React.useCallback(() => {
    if (isJobActive) return; // Prevent closing while audit is running
    resetJob();
    onClose();
  }, [isJobActive, onClose, resetJob]);

  // Close on Escape
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open && !isJobActive) {
        handleClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isJobActive, handleClose]);

  const filteredProducts = React.useMemo(() => {
    if (!searchFilter.trim()) return products.slice(0, 10);
    const q = searchFilter.toLowerCase().trim();
    return products.filter((p) => p.title.toLowerCase().includes(q)).slice(0, 10);
  }, [products, searchFilter]);

  const handleStartAudit = async () => {
    if (isJobActive) return; // Prevent duplicate clicks
    if (!activeClient?.id) {
      showToast({
        title: 'Error',
        description: 'No active client selected. Please select a client first.',
        type: 'error',
      });
      return;
    }

    if (!targetProduct) {
      showToast({
        title: 'Error',
        description: 'Please select a product to audit.',
        type: 'error',
      });
      return;
    }

    const productHandle = targetProduct.url ? targetProduct.url.replace('/products/', '') : undefined;

    showToast({
      title: 'Audit Queued',
      description: `Dispatched ${targetProduct.title} to SEO-91 Agent Queue...`,
      type: 'info',
    });

    await startJob({
      jobType: 'product_seo_refresh',
      agentType: 'product_seo',
      priority: 'high',
      payload: {
        product_id: targetProduct.id,
        product_handle: productHandle,
        product_name: targetProduct.title,
        skip_refresh: false,
      },
    });
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-sheet-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={handleClose}
      />

      {/* Dialog card */}
      <div className="relative w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {!isJobActive && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-md p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 id="audit-sheet-title" className="text-base font-semibold text-slate-100">
                Run Product SEO Audit
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Trigger asynchronous SEO analysis with SEO-12 via SEO-91 Agent Queue. Results will be persisted to Supabase and reloaded automatically.
            </p>
          </div>

          {/* Job Status Banner */}
          <JobStatusIndicator
            status={jobStatus}
            jobData={jobData}
            errorMessage={jobError}
          />

            {/* Target Product Selection */}
            {product ? (
              <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-3.5 space-y-1">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Target Product</span>
                <p className="text-sm font-semibold text-slate-100">{product.title}</p>
                <p className="text-xs text-slate-400 font-mono">{product.url}</p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">
                  Select Product to Audit {totalProductsCount ? `(${totalProductsCount} in catalogue)` : ''}
                </label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search product title..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/60 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1 rounded-lg border border-slate-800 bg-slate-950/40 p-1">
                  {filteredProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProductId(p.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                        selectedProductId === p.id
                          ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate max-w-[320px]">{p.title}</span>
                      <span className="text-[10px] text-slate-500 shrink-0 font-mono">
                        {p.seoHealth !== null ? `${p.seoHealth}%` : 'Un-audited'}
                      </span>
                    </button>
                  ))}
                  {filteredProducts.length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-2">No matching products found.</p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                disabled={isJobActive}
                className="text-xs cursor-pointer"
              >
                {jobStatus === 'completed' ? 'Close' : 'Cancel'}
              </Button>
              <Button
                size="sm"
                onClick={handleStartAudit}
                disabled={isJobActive || !targetProduct}
                className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium cursor-pointer disabled:opacity-50"
              >
                {isJobActive ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{jobStatus === 'queued' ? 'Queued in SEO-91...' : 'Auditing...'}</span>
                  </>
                ) : jobStatus === 'completed' ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Re-run Product Audit</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Run Product Audit</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
  );
}
