'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Package, Plug } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ProductsEmptyState() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900/40">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mb-4 ring-8 ring-blue-50/50 dark:ring-blue-950/30">
        <Package className="h-7 w-7" />
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        No products available
      </h3>

      <p className="mt-1.5 max-w-sm text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        Connect Shopify or import product catalog data to begin comprehensive Product SEO audits, structured data validation, and rank monitoring.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          size="sm"
          onClick={() => router.push('/integrations')}
          className="gap-2 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium cursor-pointer"
        >
          <Plug className="h-3.5 w-3.5" />
          Manage Integrations
        </Button>
      </div>
    </div>
  );
}
