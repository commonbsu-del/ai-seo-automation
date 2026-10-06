import { Suspense } from 'react';
import { Metadata } from 'next';
import { ProductDetailPageContent } from '@/components/products/product-detail-page';
import { MOCK_PRODUCTS } from '@/data/mock-products';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

import { getCurrentClient } from '@/lib/auth/client-access';
import { getClientProductDetail } from '@/lib/data/products';

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const product = activeClient ? await getClientProductDetail(activeClient.id, id) : null;
  const fallback = MOCK_PRODUCTS.find(p => p.id === id || p.url.endsWith(id));
  const activeProduct = product || fallback;
  const title = activeProduct ? `${activeProduct.title} — Product SEO | BrandSure` : 'Product Detail — SEO | BrandSure';

  return {
    title,
    description: `Product SEO health, keywords, images and internal link audit for ${activeProduct?.title || 'product'}.`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const activeClient = await getCurrentClient();
  const initialProduct = activeClient ? await getClientProductDetail(activeClient.id, id) : null;

  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-14 bg-[#12161f] border border-[#1e2532] rounded-xl w-1/2"></div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-20 bg-[#12161f] border border-[#1e2532] rounded-xl"></div>
            ))}
          </div>
          <div className="h-10 bg-[#12161f] border border-[#1e2532] rounded-xl w-1/3"></div>
          <div className="h-72 bg-[#12161f] border border-[#1e2532] rounded-xl"></div>
        </div>
      }
    >
      <ProductDetailPageContent productId={id} initialProduct={initialProduct} />
    </Suspense>
  );
}
