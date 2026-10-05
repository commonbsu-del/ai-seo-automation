import { Suspense } from 'react';
import { Metadata } from 'next';
import { ProductsPageContent } from '@/components/products/products-page';

export const metadata: Metadata = {
  title: 'Products | BrandSure SEO',
  description: 'Monitor Product SEO health, search visibility and optimization issues.',
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 bg-[#12161f] border border-[#1e2532] rounded-xl w-1/3"></div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-[#12161f] border border-[#1e2532] rounded-xl"></div>
            ))}
          </div>
          <div className="h-12 bg-[#12161f] border border-[#1e2532] rounded-xl"></div>
          <div className="h-96 bg-[#12161f] border border-[#1e2532] rounded-xl"></div>
        </div>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
