export type ProductHealthTier = 'healthy' | 'needs_attention' | 'critical' | 'not_audited';

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';

export type IssueCategory = 'metadata' | 'content' | 'images' | 'internal_links' | 'technical';

export type ProductCategory =
  | 'Sofas'
  | 'Sofa Beds'
  | 'L Shape Sofas'
  | 'Recliners'
  | 'Accent Chairs'
  | 'Beds'
  | 'Dining'
  | 'Ottomans';

export type ProductSeoFieldStatus =
  | 'good'
  | 'needs_improvement'
  | 'missing'
  | 'too_long'
  | 'too_short'
  | 'duplicate';

export interface ProductRankingKeyword {
  keyword: string;
  volume: number;
  position: number | null;
  change: number | null; // e.g. -2 = dropped 2, +3 = gained 3
  intent: 'commercial' | 'transactional' | 'informational' | 'navigational';
}

export interface ProductImageItem {
  id: string;
  file: string;
  alt: string;
  status: 'missing' | 'optimized';
  size: string;
  previewColor?: string;
}

export interface ProductInternalLinkItem {
  id: string;
  sourcePage: string;
  anchorText: string;
  target: string;
  type: 'inbound' | 'outbound' | 'description' | 'related';
  status: 'active' | 'broken' | 'redirect';
}

export interface ProductIssueItem {
  id: string;
  severity: IssueSeverity;
  title: string;
  category: IssueCategory;
  impact: string;
  recommendation: string;
  status: 'open' | 'resolved';
}

export interface ProductAuditHistoryItem {
  id: string;
  executionId?: string | null;
  date: string;
  auditedAt?: string;
  status?: string;
  productId?: string;
  mainKeyword?: string | null;
  positionAtAudit?: number | null;
  issueCount: number;
  findingsDetected?: number | null;
  findingsCreated?: number | null;
  apiCostUsd?: number | null;
  seoHealth?: number | null;
  summary: string;
}

export interface ProductHistoryPoint {
  date: string;
  value: number;
}

export interface ProductDetailItem {
  id: string; // URL slug e.g. 'linea-luxury-sofa'
  clientId: string;
  title: string;
  url: string;
  liveUrl: string;
  category: ProductCategory;
  seoHealth: number | null;
  healthTier: ProductHealthTier;
  mainKeyword: string | null;
  currentPosition: number | null; // Google Search Console / SERP position
  previousPosition: number | null;
  bestPosition: number | null;
  searchVolume: number | null;
  issueCount: number;
  criticalIssueCount: number;
  highIssueCount: number;
  lastAuditedAt: string;
  lastAuditedCategory: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'older' | 'never';
  breakdown: {
    metadata: number;
    content: number;
    images: number;
    internalLinks: number;
    technical: number;
  };
  seoFields: {
    seoTitle: { value: string; length: number; max: number; status: ProductSeoFieldStatus };
    metaDescription: { value: string; length: number; max: number; status: ProductSeoFieldStatus };
    h1: { value: string; status: ProductSeoFieldStatus };
    canonicalUrl: { value: string; status: ProductSeoFieldStatus; isSelfCanonical: boolean };
    productUrl: { value: string; status: ProductSeoFieldStatus };
    wordCount: { value: number; recommendedMin: number; status: ProductSeoFieldStatus };
    structuredData: { detected: boolean; schemaType: string; status: ProductSeoFieldStatus };
    indexability: { isIndexable: boolean; status: ProductSeoFieldStatus };
    primaryKeywordUsage: {
      inTitle: boolean;
      inH1: boolean;
      inMetaDesc: boolean;
      inContent: boolean;
      density: string;
    };
  };
  keywords: ProductRankingKeyword[];
  images: ProductImageItem[];
  internalLinks: ProductInternalLinkItem[];
  issues: ProductIssueItem[];
  healthHistory: ProductHistoryPoint[];
  rankingHistory: ProductHistoryPoint[];
  issueHistory?: ProductHistoryPoint[];
  auditHistory: ProductAuditHistoryItem[];
}

export interface ProductsKPIs {
  total: number;
  healthy: number;
  needsAttention: number;
  critical: number;
  notAudited: number;
}

export const WEXLEY_PRODUCTS_KPIS: ProductsKPIs = {
  total: 46,
  healthy: 28,
  needsAttention: 15,
  critical: 3,
  notAudited: 4,
};

// Helper descriptors
export function getHealthDescriptor(score: number | null): {
  label: string;
  tier: ProductHealthTier;
  colorClass: string;
  barColor: string;
  badgeVariant: 'success' | 'warning' | 'danger' | 'neutral';
} {
  if (score === null || score === undefined) {
    return {
      label: 'Not Audited',
      tier: 'not_audited',
      colorClass: 'text-slate-400 dark:text-slate-500',
      barColor: '#64748b',
      badgeVariant: 'neutral',
    };
  }
  if (score >= 80) {
    return {
      label: 'Healthy',
      tier: 'healthy',
      colorClass: 'text-emerald-500 dark:text-emerald-400',
      barColor: '#10b981',
      badgeVariant: 'success',
    };
  }
  if (score >= 50) {
    return {
      label: 'Needs Attention',
      tier: 'needs_attention',
      colorClass: 'text-amber-500 dark:text-amber-400',
      barColor: '#f59e0b',
      badgeVariant: 'warning',
    };
  }
  return {
    label: 'Critical',
    tier: 'critical',
    colorClass: 'text-rose-500 dark:text-rose-400',
    barColor: '#f43f5e',
    badgeVariant: 'danger',
  };
}

export function formatProductPosition(pos: number | null): string {
  if (pos === null || pos === undefined) return '—';
  return `#${pos}`;
}

// Aliases for compatibility across components
export type ProductRecord = ProductDetailItem;
export type ProductDetailRecord = ProductDetailItem;
export type ProductIssue = ProductIssueItem;
export type ProductKeywordItem = ProductRankingKeyword;
export type SeoFieldStatus = ProductSeoFieldStatus;

export function getProductDetailById(idOrSlug: string): ProductDetailItem | undefined {
  return MOCK_PRODUCTS.find((p) => p.id === idOrSlug || p.url.endsWith(idOrSlug));
}

export const MOCK_PRODUCTS: ProductDetailItem[] = [
  {
    id: 'linea-luxury-sofa',
    clientId: 'wexley',
    title: 'Linea Luxury Sofa',
    url: '/products/linea-luxury-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/linea-luxury-sofa',
    category: 'Sofas',
    seoHealth: 76,
    healthTier: 'needs_attention',
    mainKeyword: 'luxury sofa bangalore',
    currentPosition: 15,
    previousPosition: 11,
    bestPosition: 8,
    searchVolume: 70,
    issueCount: 3,
    criticalIssueCount: 0,
    highIssueCount: 1,
    lastAuditedAt: 'Today 10:30 AM',
    lastAuditedCategory: 'today',
    breakdown: {
      metadata: 88,
      content: 72,
      images: 58,
      internalLinks: 40,
      technical: 90,
    },
    seoFields: {
      seoTitle: {
        value: 'Linea Luxury Sofa | Wexley Designer Furniture',
        length: 44,
        max: 60,
        status: 'good',
      },
      metaDescription: {
        value: 'Handcrafted luxury sofa in premium upholstery. Ergonomic cushioning, solid oak timber frame and bespoke Bangalore delivery.',
        length: 124,
        max: 160,
        status: 'good',
      },
      h1: { value: 'Linea Luxury Sofa', status: 'good' },
      canonicalUrl: {
        value: 'https://wexley.in/collections/sofas/linea-luxury-sofa',
        status: 'good',
        isSelfCanonical: true,
      },
      productUrl: { value: '/products/linea-luxury-sofa', status: 'good' },
      wordCount: { value: 480, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product, Offer', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: {
        inTitle: true,
        inH1: false,
        inMetaDesc: true,
        inContent: true,
        density: '1.2%',
      },
    },
    keywords: [
      { keyword: 'luxury sofa bangalore', volume: 70, position: 15, change: -4, intent: 'commercial' },
      { keyword: 'modern luxury sofa', volume: 110, position: 22, change: 3, intent: 'commercial' },
      { keyword: 'premium sofa bangalore', volume: 90, position: null, change: null, intent: 'transactional' },
      { keyword: 'handcrafted leather sofa', volume: 50, position: 18, change: 2, intent: 'commercial' },
    ],
    images: [
      { id: 'img-1', file: 'linea-front-angle.jpg', alt: '', status: 'missing', size: '184 KB' },
      { id: 'img-2', file: 'linea-side-fabric.jpg', alt: '', status: 'missing', size: '210 KB' },
      { id: 'img-3', file: 'linea-cushion-detail.jpg', alt: '', status: 'missing', size: '142 KB' },
      { id: 'img-4', file: 'linea-room-styling.jpg', alt: '', status: 'missing', size: '320 KB' },
      { id: 'img-5', file: 'linea-timber-leg.jpg', alt: '', status: 'missing', size: '95 KB' },
      { id: 'img-6', file: 'linea-back-view.jpg', alt: '', status: 'missing', size: '160 KB' },
      { id: 'img-7', file: 'linea-dimension-chart.jpg', alt: '', status: 'missing', size: '110 KB' },
    ],
    internalLinks: [
      { id: 'link-1', sourcePage: '/collections/sofas', anchorText: 'Linea Luxury Sofa', target: '/products/linea-luxury-sofa', type: 'related', status: 'active' },
      { id: 'link-2', sourcePage: '/collections/living-room', anchorText: 'luxury sofa collection', target: '/products/linea-luxury-sofa', type: 'related', status: 'active' },
    ],
    issues: [
      {
        id: 'iss-1',
        severity: 'high',
        title: '7 images missing ALT text',
        category: 'images',
        impact: 'Accessibility / Image Search / Relevance',
        recommendation: 'Add descriptive ALT text to all 7 gallery images without keyword stuffing.',
        status: 'open',
      },
      {
        id: 'iss-2',
        severity: 'medium',
        title: 'No inbound contextual internal links',
        category: 'internal_links',
        impact: 'Page authority flow & indexing priority',
        recommendation: 'Add contextual links from supporting blog guides and living room category pages.',
        status: 'open',
      },
      {
        id: 'iss-3',
        severity: 'medium',
        title: 'Product description lacks internal links',
        category: 'content',
        impact: 'Crawl depth and related category engagement',
        recommendation: 'Add contextual internal links within description to matching coffee tables or fabric care guides.',
        status: 'open',
      },
    ],
    healthHistory: [
      { date: 'Sep 1', value: 62 },
      { date: 'Sep 8', value: 65 },
      { date: 'Sep 15', value: 71 },
      { date: 'Sep 22', value: 73 },
      { date: 'Oct 5', value: 76 },
    ],
    rankingHistory: [
      { date: 'Sep 1', value: 22 },
      { date: 'Sep 8', value: 18 },
      { date: 'Sep 15', value: 16 },
      { date: 'Sep 22', value: 13 },
      { date: 'Oct 5', value: 15 },
    ],
    auditHistory: [
      { id: 'aud-1', date: 'Today 10:30 AM', seoHealth: 76, issueCount: 3, summary: 'Audit refreshed: 1 High issue, 2 Medium issues detected.' },
      { id: 'aud-2', date: 'Sep 28, 2026', seoHealth: 73, issueCount: 5, summary: 'Word count improved to 480 words. Title tag optimized.' },
      { id: 'aud-3', date: 'Sep 21, 2026', seoHealth: 71, issueCount: 6, summary: 'Initial structured schema validator added.' },
    ],
  },
  {
    id: 'silas-l-shape-sofa',
    clientId: 'wexley',
    title: 'Silas L Shape Sofa',
    url: '/products/silas-l-shape-sofa',
    liveUrl: 'https://wexley.in/collections/l-shape-sofas/silas-l-shape-sofa',
    category: 'L Shape Sofas',
    seoHealth: 88,
    healthTier: 'healthy',
    mainKeyword: 'l shape sofa bangalore',
    currentPosition: 6,
    previousPosition: 8,
    bestPosition: 4,
    searchVolume: 320,
    issueCount: 1,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Today 9:15 AM',
    lastAuditedCategory: 'today',
    breakdown: { metadata: 94, content: 90, images: 85, internalLinks: 78, technical: 92 },
    seoFields: {
      seoTitle: { value: 'Silas L Shape Sectional Sofa | Wexley Living', length: 42, max: 60, status: 'good' },
      metaDescription: { value: 'Spacious L-shaped modular sectional sofa designed for contemporary Bangalore living spaces with water-resistant upholstery.', length: 119, max: 160, status: 'good' },
      h1: { value: 'Silas L Shape Sofa', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/l-shape-sofas/silas-l-shape-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/silas-l-shape-sofa', status: 'good' },
      wordCount: { value: 620, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product, AggregateRating', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '1.8%' },
    },
    keywords: [
      { keyword: 'l shape sofa bangalore', volume: 320, position: 6, change: 2, intent: 'commercial' },
      { keyword: 'corner sofa sets bangalore', volume: 140, position: 11, change: 1, intent: 'commercial' },
    ],
    images: [
      { id: 'img-1', file: 'silas-front.jpg', alt: 'Silas L shape corner sectional sofa in grey fabric', status: 'optimized', size: '140 KB' },
      { id: 'img-2', file: 'silas-chaise.jpg', alt: '', status: 'missing', size: '180 KB' },
    ],
    internalLinks: [
      { id: 'link-1', sourcePage: '/collections/l-shape-sofas', anchorText: 'Silas L Shape', target: '/products/silas-l-shape-sofa', type: 'inbound', status: 'active' },
      { id: 'link-2', sourcePage: '/blog/best-l-shape-sofas', anchorText: 'Silas Sectional', target: '/products/silas-l-shape-sofa', type: 'inbound', status: 'active' },
    ],
    issues: [
      { id: 'iss-1', severity: 'low', title: '1 image missing ALT text', category: 'images', impact: 'Image SEO completeness', recommendation: 'Add ALT attribute to chaise detail image.', status: 'open' },
    ],
    healthHistory: [
      { date: 'Sep 1', value: 78 },
      { date: 'Sep 15', value: 84 },
      { date: 'Oct 5', value: 88 },
    ],
    rankingHistory: [
      { date: 'Sep 1', value: 12 },
      { date: 'Sep 15', value: 8 },
      { date: 'Oct 5', value: 6 },
    ],
    auditHistory: [
      { id: 'aud-1', date: 'Today 9:15 AM', seoHealth: 88, issueCount: 1, summary: 'Clean audit score. Only 1 low-priority image ALT missing.' },
    ],
  },
  {
    id: 'dalia-sofa',
    clientId: 'wexley',
    title: 'Dalia Sofa',
    url: '/products/dalia-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/dalia-sofa',
    category: 'Sofas',
    seoHealth: 92,
    healthTier: 'healthy',
    mainKeyword: 'custom sofa bangalore',
    currentPosition: 4,
    previousPosition: 4,
    bestPosition: 3,
    searchVolume: 410,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Yesterday 4:00 PM',
    lastAuditedCategory: 'yesterday',
    breakdown: { metadata: 96, content: 94, images: 90, internalLinks: 88, technical: 95 },
    seoFields: {
      seoTitle: { value: 'Dalia Custom Handcrafted Sofa | Wexley Bangalore', length: 47, max: 60, status: 'good' },
      metaDescription: { value: 'Bespoke custom sofa with solid teak framing, Italian foam padding, and 40+ designer fabric options made to order in Bangalore.', length: 128, max: 160, status: 'good' },
      h1: { value: 'Dalia Custom Sofa', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofas/dalia-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/dalia-sofa', status: 'good' },
      wordCount: { value: 750, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product, Review', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '2.1%' },
    },
    keywords: [
      { keyword: 'custom sofa bangalore', volume: 410, position: 4, change: 0, intent: 'commercial' },
      { keyword: 'custom made sofa bangalore', volume: 180, position: 5, change: 1, intent: 'transactional' },
    ],
    images: [
      { id: 'img-1', file: 'dalia-studio.jpg', alt: 'Dalia handcrafted custom sofa in oatmeal linen', status: 'optimized', size: '120 KB' },
    ],
    internalLinks: [
      { id: 'link-1', sourcePage: '/collections/sofas', anchorText: 'Dalia Custom Sofa', target: '/products/dalia-sofa', type: 'inbound', status: 'active' },
    ],
    issues: [],
    healthHistory: [{ date: 'Sep 1', value: 85 }, { date: 'Oct 4', value: 92 }],
    rankingHistory: [{ date: 'Sep 1', value: 7 }, { date: 'Oct 4', value: 4 }],
    auditHistory: [
      { id: 'aud-1', date: 'Yesterday 4:00 PM', seoHealth: 92, issueCount: 0, summary: 'All SEO indicators optimal. Position #4 on Google.' },
    ],
  },
  {
    id: 'amber-sofa',
    clientId: 'wexley',
    title: 'Amber Sofa',
    url: '/products/amber-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/amber-sofa',
    category: 'Sofas',
    seoHealth: 44,
    healthTier: 'critical',
    mainKeyword: '3 seater sofa bangalore',
    currentPosition: 38,
    previousPosition: 26,
    bestPosition: 19,
    searchVolume: 290,
    issueCount: 6,
    criticalIssueCount: 2,
    highIssueCount: 3,
    lastAuditedAt: '2 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 35, content: 40, images: 42, internalLinks: 20, technical: 82 },
    seoFields: {
      seoTitle: { value: 'Amber', length: 5, max: 60, status: 'too_short' },
      metaDescription: { value: '', length: 0, max: 160, status: 'missing' },
      h1: { value: 'Amber', status: 'needs_improvement' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofas/amber-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/amber-sofa', status: 'good' },
      wordCount: { value: 110, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [
      { keyword: '3 seater sofa bangalore', volume: 290, position: 38, change: -12, intent: 'commercial' },
    ],
    images: [
      { id: 'img-1', file: 'amber-1.jpg', alt: '', status: 'missing', size: '540 KB' },
      { id: 'img-2', file: 'amber-2.jpg', alt: '', status: 'missing', size: '610 KB' },
    ],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'critical', title: 'Missing meta description', category: 'metadata', impact: 'SERP CTR and snippet display', recommendation: 'Write compelling meta description featuring 3 seater sofa keyword.', status: 'open' },
      { id: 'iss-2', severity: 'critical', title: 'Missing Product structured data (schema.org)', category: 'technical', impact: 'Rich snippet loss (price, rating, availability)', recommendation: 'Implement JSON-LD Product schema.', status: 'open' },
      { id: 'iss-3', severity: 'high', title: 'Thin product description (110 words)', category: 'content', impact: 'Content depth & topical authority', recommendation: 'Expand description to at least 350 words highlighting features.', status: 'open' },
      { id: 'iss-4', severity: 'high', title: 'Page title is too short (5 characters)', category: 'metadata', impact: 'Search relevance and keyword targeting', recommendation: 'Update title to include brand and primary keyword.', status: 'open' },
      { id: 'iss-5', severity: 'medium', title: 'All product images lack ALT attributes', category: 'images', impact: 'Accessibility and image search', recommendation: 'Add descriptive ALT tags to all images.', status: 'open' },
      { id: 'iss-6', severity: 'medium', title: 'Zero internal links pointing to this product', category: 'internal_links', impact: 'Internal PageRank flow', recommendation: 'Link from Sofas collection and homepage featured carousel.', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 58 }, { date: 'Oct 3', value: 44 }],
    rankingHistory: [{ date: 'Sep 1', value: 20 }, { date: 'Oct 3', value: 38 }],
    auditHistory: [
      { id: 'aud-1', date: '2 days ago', seoHealth: 44, issueCount: 6, summary: 'Critical issues detected: Missing metadata, zero schema, and thin content.' },
    ],
  },
  {
    id: 'austin-l-shape-sofa',
    clientId: 'wexley',
    title: 'Austin L Shape Sofa',
    url: '/products/austin-l-shape-sofa',
    liveUrl: 'https://wexley.in/collections/l-shape-sofas/austin-l-shape-sofa',
    category: 'L Shape Sofas',
    seoHealth: 82,
    healthTier: 'healthy',
    mainKeyword: 'luxury sectional sofa bangalore',
    currentPosition: 8,
    previousPosition: 10,
    bestPosition: 7,
    searchVolume: 150,
    issueCount: 1,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: '3 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 88, content: 84, images: 80, internalLinks: 70, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Austin Luxury Sectional L-Shape Sofa | Wexley', length: 45, max: 60, status: 'good' },
      metaDescription: { value: 'Premium modular luxury sectional sofa in Bangalore with plush feather-fill cushions and kiln-dried hardwood structure.', length: 119, max: 160, status: 'good' },
      h1: { value: 'Austin L Shape Sofa', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/l-shape-sofas/austin-l-shape-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/austin-l-shape-sofa', status: 'good' },
      wordCount: { value: 510, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: false, inMetaDesc: true, inContent: true, density: '1.4%' },
    },
    keywords: [
      { keyword: 'luxury sectional sofa bangalore', volume: 150, position: 8, change: 2, intent: 'commercial' },
    ],
    images: [{ id: 'img-1', file: 'austin-main.jpg', alt: 'Austin L shape sectional in cream velvet', status: 'optimized', size: '130 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/l-shape-sofas', anchorText: 'Austin Sectional', target: '/products/austin-l-shape-sofa', type: 'inbound', status: 'active' }],
    issues: [
      { id: 'iss-1', severity: 'low', title: 'Main keyword missing from H1 heading', category: 'metadata', impact: 'On-page topical relevance', recommendation: 'Align H1 to include "Sectional" descriptor.', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 78 }, { date: 'Oct 2', value: 82 }],
    rankingHistory: [{ date: 'Sep 1', value: 14 }, { date: 'Oct 2', value: 8 }],
    auditHistory: [{ id: 'aud-1', date: '3 days ago', seoHealth: 82, issueCount: 1, summary: 'Audited successfully. Top 10 ranking position intact.' }],
  },
  {
    id: 'durres-sofa-bed',
    clientId: 'wexley',
    title: 'Durres Sofa Bed',
    url: '/products/durres-sofa-bed',
    liveUrl: 'https://wexley.in/collections/sofa-beds/durres-sofa-bed',
    category: 'Sofa Beds',
    seoHealth: 68,
    healthTier: 'needs_attention',
    mainKeyword: 'sofa bed bangalore',
    currentPosition: 18,
    previousPosition: 14,
    bestPosition: 11,
    searchVolume: 520,
    issueCount: 4,
    criticalIssueCount: 0,
    highIssueCount: 1,
    lastAuditedAt: 'Today 10:00 AM',
    lastAuditedCategory: 'today',
    breakdown: { metadata: 75, content: 65, images: 60, internalLinks: 50, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Durres Convertable Sofa Bed | Wexley', length: 36, max: 60, status: 'good' },
      metaDescription: { value: 'Space-saving sofa bed with dual-purpose hydraulic mechanism.', length: 60, max: 160, status: 'too_short' },
      h1: { value: 'Durres Sofa Bed', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofa-beds/durres-sofa-bed', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/durres-sofa-bed', status: 'good' },
      wordCount: { value: 340, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: false, inContent: true, density: '1.0%' },
    },
    keywords: [
      { keyword: 'sofa bed bangalore', volume: 520, position: 18, change: -4, intent: 'commercial' },
      { keyword: 'convertible sofa bed online', volume: 210, position: 24, change: 1, intent: 'transactional' },
    ],
    images: [
      { id: 'img-1', file: 'durres-closed.jpg', alt: '', status: 'missing', size: '205 KB' },
      { id: 'img-2', file: 'durres-open.jpg', alt: '', status: 'missing', size: '220 KB' },
    ],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'high', title: 'Meta description too short (60 chars)', category: 'metadata', impact: 'Search snippet click-through rate', recommendation: 'Expand meta description to ~145 characters with key conversion hooks.', status: 'open' },
      { id: 'iss-2', severity: 'medium', title: '2 product images missing ALT tags', category: 'images', impact: 'Image search visibility', recommendation: 'Add ALT attributes describing closed and open sofa bed states.', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 72 }, { date: 'Oct 5', value: 68 }],
    rankingHistory: [{ date: 'Sep 1', value: 14 }, { date: 'Oct 5', value: 18 }],
    auditHistory: [{ id: 'aud-1', date: 'Today 10:00 AM', seoHealth: 68, issueCount: 4, summary: 'Position dropped to #18. Meta description and image ALTs need attention.' }],
  },
  {
    id: 'milano-3-seater-sofa',
    clientId: 'wexley',
    title: 'Milano 3 Seater Sofa',
    url: '/products/milano-3-seater-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/milano-3-seater-sofa',
    category: 'Sofas',
    seoHealth: 38,
    healthTier: 'critical',
    mainKeyword: 'modern 3 seater sofa',
    currentPosition: 48,
    previousPosition: 35,
    bestPosition: 22,
    searchVolume: 180,
    issueCount: 7,
    criticalIssueCount: 2,
    highIssueCount: 3,
    lastAuditedAt: '5 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 30, content: 35, images: 40, internalLinks: 15, technical: 70 },
    seoFields: {
      seoTitle: { value: 'Product #402', length: 12, max: 60, status: 'missing' },
      metaDescription: { value: '', length: 0, max: 160, status: 'missing' },
      h1: { value: 'Milano 3 Seater', status: 'needs_improvement' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofas/milano-3-seater-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/milano-3-seater-sofa', status: 'good' },
      wordCount: { value: 90, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [{ keyword: 'modern 3 seater sofa', volume: 180, position: 48, change: -13, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'milano.jpg', alt: '', status: 'missing', size: '640 KB' }],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'critical', title: 'Default SKU title tag in production', category: 'metadata', impact: 'Severe loss of search relevance', recommendation: 'Replace "Product #402" with optimized product title.', status: 'open' },
      { id: 'iss-2', severity: 'critical', title: 'Zero schema markup', category: 'technical', impact: 'No rich snippet eligibility', recommendation: 'Add JSON-LD Product schema.', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 45 }, { date: 'Sep 30', value: 38 }],
    rankingHistory: [{ date: 'Sep 1', value: 32 }, { date: 'Sep 30', value: 48 }],
    auditHistory: [{ id: 'aud-1', date: '5 days ago', seoHealth: 38, issueCount: 7, summary: 'Critical SEO defects found. Requires immediate metadata fix.' }],
  },
  {
    id: 'jovik-sofa',
    clientId: 'wexley',
    title: 'Jovik Sofa',
    url: '/products/jovik-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/jovik-sofa',
    category: 'Sofas',
    seoHealth: 85,
    healthTier: 'healthy',
    mainKeyword: 'designer sofa bangalore',
    currentPosition: 7,
    previousPosition: 7,
    bestPosition: 5,
    searchVolume: 120,
    issueCount: 1,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Yesterday 2:30 PM',
    lastAuditedCategory: 'yesterday',
    breakdown: { metadata: 90, content: 88, images: 82, internalLinks: 78, technical: 88 },
    seoFields: {
      seoTitle: { value: 'Jovik Designer Curved Sofa | Wexley Bangalore', length: 45, max: 60, status: 'good' },
      metaDescription: { value: 'Minimalist curved silhouette sofa in textured boucle fabric. Designed in Scandinavia, made in Bangalore.', length: 104, max: 160, status: 'good' },
      h1: { value: 'Jovik Designer Sofa', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofas/jovik-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/jovik-sofa', status: 'good' },
      wordCount: { value: 460, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: false, inContent: true, density: '1.5%' },
    },
    keywords: [{ keyword: 'designer sofa bangalore', volume: 120, position: 7, change: 0, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'jovik-boucle.jpg', alt: 'Jovik curved designer sofa in ivory boucle', status: 'optimized', size: '150 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/sofas', anchorText: 'Jovik Sofa', target: '/products/jovik-sofa', type: 'inbound', status: 'active' }],
    issues: [{ id: 'iss-1', severity: 'low', title: 'Target keyword missing in meta description', category: 'metadata', impact: 'Search term bolding in snippet', recommendation: 'Include "designer sofa" in meta description copy.', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 80 }, { date: 'Oct 4', value: 85 }],
    rankingHistory: [{ date: 'Sep 1', value: 9 }, { date: 'Oct 4', value: 7 }],
    auditHistory: [{ id: 'aud-1', date: 'Yesterday 2:30 PM', seoHealth: 85, issueCount: 1, summary: 'Stable high-tier product ranking at #7.' }],
  },
  {
    id: 'oslo-recliner',
    clientId: 'wexley',
    title: 'Oslo Recliner',
    url: '/products/oslo-recliner',
    liveUrl: 'https://wexley.in/collections/recliners/oslo-recliner',
    category: 'Recliners',
    seoHealth: 74,
    healthTier: 'needs_attention',
    mainKeyword: 'recliner sofa bangalore',
    currentPosition: 19,
    previousPosition: 16,
    bestPosition: 12,
    searchVolume: 340,
    issueCount: 3,
    criticalIssueCount: 0,
    highIssueCount: 1,
    lastAuditedAt: '4 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 80, content: 70, images: 68, internalLinks: 60, technical: 92 },
    seoFields: {
      seoTitle: { value: 'Oslo Motorized Recliner Armchair | Wexley', length: 41, max: 60, status: 'good' },
      metaDescription: { value: 'German motor technology with dual-position footrest and supple top-grain leather.', length: 82, max: 160, status: 'too_short' },
      h1: { value: 'Oslo Recliner', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/recliners/oslo-recliner', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/oslo-recliner', status: 'good' },
      wordCount: { value: 380, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: true, density: '0.8%' },
    },
    keywords: [{ keyword: 'recliner sofa bangalore', volume: 340, position: 19, change: -3, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'oslo-leather.jpg', alt: '', status: 'missing', size: '210 KB' }],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'high', title: 'Primary keyword missing in title and H1', category: 'metadata', impact: 'Search intent match', recommendation: 'Add "Recliner Sofa" into title and H1.', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 75 }, { date: 'Oct 1', value: 74 }],
    rankingHistory: [{ date: 'Sep 1', value: 15 }, { date: 'Oct 1', value: 19 }],
    auditHistory: [{ id: 'aud-1', date: '4 days ago', seoHealth: 74, issueCount: 3, summary: 'Needs keyword alignment in title.' }],
  },
  {
    id: 'avery-accent-chair',
    clientId: 'wexley',
    title: 'Avery Accent Chair',
    url: '/products/avery-accent-chair',
    liveUrl: 'https://wexley.in/collections/accent-chairs/avery-accent-chair',
    category: 'Accent Chairs',
    seoHealth: 89,
    healthTier: 'healthy',
    mainKeyword: 'accent chair bangalore',
    currentPosition: 5,
    previousPosition: 7,
    bestPosition: 5,
    searchVolume: 160,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Today 10:30 AM',
    lastAuditedCategory: 'today',
    breakdown: { metadata: 92, content: 90, images: 88, internalLinks: 85, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Avery Modern Accent Chair | Wexley Living', length: 41, max: 60, status: 'good' },
      metaDescription: { value: 'Mid-century sculptural accent chair with walnut timber legs and stain-resistant fabric for elegant homes in Bangalore.', length: 119, max: 160, status: 'good' },
      h1: { value: 'Avery Accent Chair', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/accent-chairs/avery-accent-chair', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/avery-accent-chair', status: 'good' },
      wordCount: { value: 520, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '1.9%' },
    },
    keywords: [{ keyword: 'accent chair bangalore', volume: 160, position: 5, change: 2, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'avery-walnut.jpg', alt: 'Avery modern accent chair with walnut wooden legs', status: 'optimized', size: '130 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/accent-chairs', anchorText: 'Avery Chair', target: '/products/avery-accent-chair', type: 'inbound', status: 'active' }],
    issues: [],
    healthHistory: [{ date: 'Sep 1', value: 82 }, { date: 'Oct 5', value: 89 }],
    rankingHistory: [{ date: 'Sep 1', value: 8 }, { date: 'Oct 5', value: 5 }],
    auditHistory: [{ id: 'aud-1', date: 'Today 10:30 AM', seoHealth: 89, issueCount: 0, summary: 'Top 5 position reached. Zero issues found.' }],
  },
  {
    id: 'barcelona-sofa-bed',
    clientId: 'wexley',
    title: 'Barcelona Sofa Bed',
    url: '/products/barcelona-sofa-bed',
    liveUrl: 'https://wexley.in/collections/sofa-beds/barcelona-sofa-bed',
    category: 'Sofa Beds',
    seoHealth: 62,
    healthTier: 'needs_attention',
    mainKeyword: 'wooden sofa bed bangalore',
    currentPosition: 24,
    previousPosition: 20,
    bestPosition: 15,
    searchVolume: 190,
    issueCount: 4,
    criticalIssueCount: 0,
    highIssueCount: 2,
    lastAuditedAt: '6 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 65, content: 60, images: 55, internalLinks: 40, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Barcelona Sofa Bed', length: 18, max: 60, status: 'too_short' },
      metaDescription: { value: 'Crafted from solid sheesham wood with pull-out trundle mechanism.', length: 66, max: 160, status: 'too_short' },
      h1: { value: 'Barcelona Sofa Bed', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofa-beds/barcelona-sofa-bed', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/barcelona-sofa-bed', status: 'good' },
      wordCount: { value: 290, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: true, density: '0.9%' },
    },
    keywords: [{ keyword: 'wooden sofa bed bangalore', volume: 190, position: 24, change: -4, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'barcelona-wood.jpg', alt: '', status: 'missing', size: '190 KB' }],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'high', title: 'Page title missing primary keyword & location', category: 'metadata', impact: 'Search ranking potential', recommendation: 'Update title tag with "Solid Wooden Sofa Bed | Wexley".', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 68 }, { date: 'Sep 29', value: 62 }],
    rankingHistory: [{ date: 'Sep 1', value: 18 }, { date: 'Sep 29', value: 24 }],
    auditHistory: [{ id: 'aud-1', date: '6 days ago', seoHealth: 62, issueCount: 4, summary: 'Needs title optimization and content expansion.' }],
  },
  {
    id: 'nordic-sectional-sofa',
    clientId: 'wexley',
    title: 'Nordic Sectional Sofa',
    url: '/products/nordic-sectional-sofa',
    liveUrl: 'https://wexley.in/collections/l-shape-sofas/nordic-sectional-sofa',
    category: 'L Shape Sofas',
    seoHealth: 80,
    healthTier: 'healthy',
    mainKeyword: 'nordic sofa bangalore',
    currentPosition: 9,
    previousPosition: 11,
    bestPosition: 8,
    searchVolume: 110,
    issueCount: 2,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: '3 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 85, content: 80, images: 75, internalLinks: 70, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Nordic Sectional Sofa in Premium Wool | Wexley', length: 47, max: 60, status: 'good' },
      metaDescription: { value: 'Scandinavian styled modular sectional sofa with natural ash wood trim and ergonomic deep seating.', length: 98, max: 160, status: 'good' },
      h1: { value: 'Nordic Sectional Sofa', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/l-shape-sofas/nordic-sectional-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/nordic-sectional-sofa', status: 'good' },
      wordCount: { value: 430, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '1.3%' },
    },
    keywords: [{ keyword: 'nordic sofa bangalore', volume: 110, position: 9, change: 2, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'nordic-1.jpg', alt: 'Nordic sectional in grey wool fabric', status: 'optimized', size: '160 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/l-shape-sofas', anchorText: 'Nordic Sofa', target: '/products/nordic-sectional-sofa', type: 'inbound', status: 'active' }],
    issues: [{ id: 'iss-1', severity: 'low', title: 'Internal link missing anchor keyword', category: 'internal_links', impact: 'Anchor relevance', recommendation: 'Use descriptive anchor text like "Nordic Sectional Sofa".', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 76 }, { date: 'Oct 2', value: 80 }],
    rankingHistory: [{ date: 'Sep 1', value: 12 }, { date: 'Oct 2', value: 9 }],
    auditHistory: [{ id: 'aud-1', date: '3 days ago', seoHealth: 80, issueCount: 2, summary: 'Top 10 ranking restored.' }],
  },
  {
    id: 'chelsea-3-seater-sofa',
    clientId: 'wexley',
    title: 'Chelsea 3 Seater Sofa',
    url: '/products/chelsea-3-seater-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/chelsea-3-seater-sofa',
    category: 'Sofas',
    seoHealth: 48,
    healthTier: 'critical',
    mainKeyword: 'chesterfield sofa bangalore',
    currentPosition: 34,
    previousPosition: 24,
    bestPosition: 17,
    searchVolume: 170,
    issueCount: 5,
    criticalIssueCount: 1,
    highIssueCount: 2,
    lastAuditedAt: 'Yesterday 1:00 PM',
    lastAuditedCategory: 'yesterday',
    breakdown: { metadata: 45, content: 42, images: 40, internalLinks: 25, technical: 88 },
    seoFields: {
      seoTitle: { value: 'Chelsea Sofa - Buy Online at Wexley', length: 35, max: 60, status: 'needs_improvement' },
      metaDescription: { value: 'Buy Chelsea sofa online. Best prices in Bangalore. Good quality furniture.', length: 75, max: 160, status: 'needs_improvement' },
      h1: { value: 'Chelsea 3 Seater', status: 'needs_improvement' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofas/chelsea-3-seater-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/chelsea-3-seater-sofa', status: 'good' },
      wordCount: { value: 160, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [{ keyword: 'chesterfield sofa bangalore', volume: 170, position: 34, change: -10, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'chelsea-tuft.jpg', alt: '', status: 'missing', size: '380 KB' }],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'critical', title: 'Target keyword missing across all on-page tags', category: 'metadata', impact: 'Search term mismatch', recommendation: 'Align title, meta description, and H1 with "Chesterfield Sofa Bangalore".', status: 'open' },
      { id: 'iss-2', severity: 'high', title: 'Missing Schema.org Product microdata', category: 'technical', impact: 'Rich snippets missing', recommendation: 'Inject Product JSON-LD schema.', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 55 }, { date: 'Oct 4', value: 48 }],
    rankingHistory: [{ date: 'Sep 1', value: 21 }, { date: 'Oct 4', value: 34 }],
    auditHistory: [{ id: 'aud-1', date: 'Yesterday 1:00 PM', seoHealth: 48, issueCount: 5, summary: 'Dropped 10 positions due to on-page keyword divergence.' }],
  },
  {
    id: 'milan-sofa-bed',
    clientId: 'wexley',
    title: 'Milan Sofa Bed',
    url: '/products/milan-sofa-bed',
    liveUrl: 'https://wexley.in/collections/sofa-beds/milan-sofa-bed',
    category: 'Sofa Beds',
    seoHealth: 72,
    healthTier: 'needs_attention',
    mainKeyword: 'foldable sofa bed bangalore',
    currentPosition: 16,
    previousPosition: 18,
    bestPosition: 14,
    searchVolume: 260,
    issueCount: 3,
    criticalIssueCount: 0,
    highIssueCount: 1,
    lastAuditedAt: 'Today 8:45 AM',
    lastAuditedCategory: 'today',
    breakdown: { metadata: 78, content: 74, images: 65, internalLinks: 55, technical: 88 },
    seoFields: {
      seoTitle: { value: 'Milan Compact Foldable Sofa Bed | Wexley', length: 41, max: 60, status: 'good' },
      metaDescription: { value: 'Compact click-clack foldable sofa bed with high-density foam cushioning for studio apartments in Bangalore.', length: 108, max: 160, status: 'good' },
      h1: { value: 'Milan Sofa Bed', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofa-beds/milan-sofa-bed', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/milan-sofa-bed', status: 'good' },
      wordCount: { value: 390, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: false, inMetaDesc: true, inContent: true, density: '1.1%' },
    },
    keywords: [{ keyword: 'foldable sofa bed bangalore', volume: 260, position: 16, change: 2, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'milan-closed.jpg', alt: 'Milan compact foldable sofa bed', status: 'optimized', size: '120 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/sofa-beds', anchorText: 'Milan Sofa Bed', target: '/products/milan-sofa-bed', type: 'inbound', status: 'active' }],
    issues: [{ id: 'iss-1', severity: 'medium', title: 'H1 missing "Foldable" attribute', category: 'metadata', impact: 'Search query alignment', recommendation: 'Update H1 to "Milan Foldable Sofa Bed".', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 70 }, { date: 'Oct 5', value: 72 }],
    rankingHistory: [{ date: 'Sep 1', value: 20 }, { date: 'Oct 5', value: 16 }],
    auditHistory: [{ id: 'aud-1', date: 'Today 8:45 AM', seoHealth: 72, issueCount: 3, summary: 'Modest gains on foldable queries.' }],
  },
  {
    id: 'urban-lounge-sofa',
    clientId: 'wexley',
    title: 'Urban Lounge Sofa',
    url: '/products/urban-lounge-sofa',
    liveUrl: 'https://wexley.in/collections/sofas/urban-lounge-sofa',
    category: 'Sofas',
    seoHealth: 84,
    healthTier: 'healthy',
    mainKeyword: 'fabric sofa bangalore',
    currentPosition: 8,
    previousPosition: 9,
    bestPosition: 6,
    searchVolume: 380,
    issueCount: 1,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: '4 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 88, content: 85, images: 82, internalLinks: 75, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Urban Lounge Premium Fabric Sofa | Wexley', length: 42, max: 60, status: 'good' },
      metaDescription: { value: 'High resilience foam, deep seating, and breathable fabric upholstery for comfortable everyday Bangalore living.', length: 113, max: 160, status: 'good' },
      h1: { value: 'Urban Lounge Sofa', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/sofas/urban-lounge-sofa', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/urban-lounge-sofa', status: 'good' },
      wordCount: { value: 470, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: false, inMetaDesc: true, inContent: true, density: '1.6%' },
    },
    keywords: [{ keyword: 'fabric sofa bangalore', volume: 380, position: 8, change: 1, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'urban-fabric.jpg', alt: 'Urban lounge sofa in woven fabric', status: 'optimized', size: '140 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/sofas', anchorText: 'Urban Lounge', target: '/products/urban-lounge-sofa', type: 'inbound', status: 'active' }],
    issues: [{ id: 'iss-1', severity: 'low', title: 'H1 could include "Fabric" specifier', category: 'metadata', impact: 'Heading relevance', recommendation: 'Rename H1 to Urban Lounge Fabric Sofa.', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 80 }, { date: 'Oct 1', value: 84 }],
    rankingHistory: [{ date: 'Sep 1', value: 11 }, { date: 'Oct 1', value: 8 }],
    auditHistory: [{ id: 'aud-1', date: '4 days ago', seoHealth: 84, issueCount: 1, summary: 'Holding page 1 visibility.' }],
  },
  {
    id: 'kobe-platform-bed',
    clientId: 'wexley',
    title: 'Kobe Platform Bed',
    url: '/products/kobe-platform-bed',
    liveUrl: 'https://wexley.in/collections/beds/kobe-platform-bed',
    category: 'Beds',
    seoHealth: 78,
    healthTier: 'needs_attention',
    mainKeyword: 'solid wood bed bangalore',
    currentPosition: 21,
    previousPosition: 19,
    bestPosition: 14,
    searchVolume: 220,
    issueCount: 2,
    criticalIssueCount: 0,
    highIssueCount: 1,
    lastAuditedAt: '5 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 82, content: 75, images: 72, internalLinks: 65, technical: 95 },
    seoFields: {
      seoTitle: { value: 'Kobe Minimalist Wooden Platform Bed | Wexley', length: 45, max: 60, status: 'good' },
      metaDescription: { value: 'Japanese inspired low-profile solid oak platform bed frame with slat support system.', length: 85, max: 160, status: 'too_short' },
      h1: { value: 'Kobe Platform Bed', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/beds/kobe-platform-bed', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/kobe-platform-bed', status: 'good' },
      wordCount: { value: 360, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: false, inMetaDesc: true, inContent: true, density: '1.2%' },
    },
    keywords: [{ keyword: 'solid wood bed bangalore', volume: 220, position: 21, change: -2, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'kobe-oak.jpg', alt: 'Kobe solid oak platform bed', status: 'optimized', size: '160 KB' }],
    internalLinks: [],
    issues: [{ id: 'iss-1', severity: 'medium', title: 'Short meta description', category: 'metadata', impact: 'Snippet quality', recommendation: 'Expand description to 140 chars.', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 76 }, { date: 'Sep 30', value: 78 }],
    rankingHistory: [{ date: 'Sep 1', value: 24 }, { date: 'Sep 30', value: 21 }],
    auditHistory: [{ id: 'aud-1', date: '5 days ago', seoHealth: 78, issueCount: 2, summary: 'Striking distance of page 2.' }],
  },
  {
    id: 'kyoto-dining-table-set',
    clientId: 'wexley',
    title: 'Kyoto Dining Table Set',
    url: '/products/kyoto-dining-table-set',
    liveUrl: 'https://wexley.in/collections/dining/kyoto-dining-table-set',
    category: 'Dining',
    seoHealth: 91,
    healthTier: 'healthy',
    mainKeyword: 'luxury dining table bangalore',
    currentPosition: 3,
    previousPosition: 3,
    bestPosition: 2,
    searchVolume: 280,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Yesterday 6:00 PM',
    lastAuditedCategory: 'yesterday',
    breakdown: { metadata: 95, content: 92, images: 90, internalLinks: 86, technical: 92 },
    seoFields: {
      seoTitle: { value: 'Kyoto 6-Seater Luxury Dining Table Set | Wexley', length: 47, max: 60, status: 'good' },
      metaDescription: { value: 'Solid walnut luxury dining table with 6 upholstered matching chairs. Handcrafted finish and free assembly in Bangalore.', length: 120, max: 160, status: 'good' },
      h1: { value: 'Kyoto Dining Table Set', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/dining/kyoto-dining-table-set', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/kyoto-dining-table-set', status: 'good' },
      wordCount: { value: 680, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product, Offer', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '1.9%' },
    },
    keywords: [{ keyword: 'luxury dining table bangalore', volume: 280, position: 3, change: 0, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'kyoto-dining.jpg', alt: 'Kyoto 6 seater walnut dining table set', status: 'optimized', size: '180 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/dining', anchorText: 'Kyoto Dining Set', target: '/products/kyoto-dining-table-set', type: 'inbound', status: 'active' }],
    issues: [],
    healthHistory: [{ date: 'Sep 1', value: 88 }, { date: 'Oct 4', value: 91 }],
    rankingHistory: [{ date: 'Sep 1', value: 4 }, { date: 'Oct 4', value: 3 }],
    auditHistory: [{ id: 'aud-1', date: 'Yesterday 6:00 PM', seoHealth: 91, issueCount: 0, summary: 'Top 3 ranking secured.' }],
  },
  {
    id: 'siena-reclining-armchair',
    clientId: 'wexley',
    title: 'Siena Reclining Armchair',
    url: '/products/siena-reclining-armchair',
    liveUrl: 'https://wexley.in/collections/recliners/siena-reclining-armchair',
    category: 'Recliners',
    seoHealth: 86,
    healthTier: 'healthy',
    mainKeyword: 'leather recliner chair',
    currentPosition: 6,
    previousPosition: 7,
    bestPosition: 5,
    searchVolume: 310,
    issueCount: 1,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Today 10:15 AM',
    lastAuditedCategory: 'today',
    breakdown: { metadata: 90, content: 88, images: 84, internalLinks: 78, technical: 90 },
    seoFields: {
      seoTitle: { value: 'Siena Genuine Leather Recliner Armchair | Wexley', length: 48, max: 60, status: 'good' },
      metaDescription: { value: 'Premium Italian leather reclining armchair with ergonomic lumbar support and swivel base for Bangalore residences.', length: 116, max: 160, status: 'good' },
      h1: { value: 'Siena Reclining Armchair', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/recliners/siena-reclining-armchair', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/siena-reclining-armchair', status: 'good' },
      wordCount: { value: 550, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '1.7%' },
    },
    keywords: [{ keyword: 'leather recliner chair', volume: 310, position: 6, change: 1, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'siena-leather.jpg', alt: 'Siena leather recliner armchair in tan leather', status: 'optimized', size: '145 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/recliners', anchorText: 'Siena Recliner', target: '/products/siena-reclining-armchair', type: 'inbound', status: 'active' }],
    issues: [{ id: 'iss-1', severity: 'low', title: 'Consider adding warranty schema to structured data', category: 'technical', impact: 'Enhanced merchant listing', recommendation: 'Include warrantyPromise in Product JSON-LD.', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 82 }, { date: 'Oct 5', value: 86 }],
    rankingHistory: [{ date: 'Sep 1', value: 10 }, { date: 'Oct 5', value: 6 }],
    auditHistory: [{ id: 'aud-1', date: 'Today 10:15 AM', seoHealth: 86, issueCount: 1, summary: 'Consistently strong performance.' }],
  },
  {
    id: 'verve-modular-sectional',
    clientId: 'wexley',
    title: 'Verve Modular Sectional',
    url: '/products/verve-modular-sectional',
    liveUrl: 'https://wexley.in/collections/l-shape-sofas/verve-modular-sectional',
    category: 'L Shape Sofas',
    seoHealth: 65,
    healthTier: 'needs_attention',
    mainKeyword: 'modular sofa bangalore',
    currentPosition: 27,
    previousPosition: 22,
    bestPosition: 16,
    searchVolume: 240,
    issueCount: 4,
    criticalIssueCount: 0,
    highIssueCount: 2,
    lastAuditedAt: '2 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 70, content: 65, images: 60, internalLinks: 45, technical: 85 },
    seoFields: {
      seoTitle: { value: 'Verve Modular Sofa', length: 18, max: 60, status: 'too_short' },
      metaDescription: { value: 'Customizable modular sofa units that reconfigure to fit any space.', length: 66, max: 160, status: 'too_short' },
      h1: { value: 'Verve Modular Sectional', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/l-shape-sofas/verve-modular-sectional', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/verve-modular-sectional', status: 'good' },
      wordCount: { value: 310, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: true, density: '0.8%' },
    },
    keywords: [{ keyword: 'modular sofa bangalore', volume: 240, position: 27, change: -5, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'verve-1.jpg', alt: '', status: 'missing', size: '210 KB' }],
    internalLinks: [],
    issues: [
      { id: 'iss-1', severity: 'high', title: 'Title tag missing Bangalore modifier and sectional intent', category: 'metadata', impact: 'Local search rankings', recommendation: 'Expand title to "Verve Modular Sectional Sofa | Wexley Bangalore".', status: 'open' },
    ],
    healthHistory: [{ date: 'Sep 1', value: 72 }, { date: 'Oct 3', value: 65 }],
    rankingHistory: [{ date: 'Sep 1', value: 18 }, { date: 'Oct 3', value: 27 }],
    auditHistory: [{ id: 'aud-1', date: '2 days ago', seoHealth: 65, issueCount: 4, summary: 'Fell back to page 3. Metadata updates recommended.' }],
  },
  {
    id: 'modena-accent-chair',
    clientId: 'wexley',
    title: 'Modena Accent Chair',
    url: '/products/modena-accent-chair',
    liveUrl: 'https://wexley.in/collections/accent-chairs/modena-accent-chair',
    category: 'Accent Chairs',
    seoHealth: 70,
    healthTier: 'needs_attention',
    mainKeyword: 'lounge chair bangalore',
    currentPosition: 22,
    previousPosition: 20,
    bestPosition: 15,
    searchVolume: 140,
    issueCount: 3,
    criticalIssueCount: 0,
    highIssueCount: 1,
    lastAuditedAt: '4 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 74, content: 72, images: 68, internalLinks: 50, technical: 86 },
    seoFields: {
      seoTitle: { value: 'Modena Lounge Chair | Wexley Living', length: 35, max: 60, status: 'good' },
      metaDescription: { value: 'Curved wooden frame with textured upholstery for refined home styling.', length: 71, max: 160, status: 'too_short' },
      h1: { value: 'Modena Accent Chair', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/accent-chairs/modena-accent-chair', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/modena-accent-chair', status: 'good' },
      wordCount: { value: 340, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: false, inMetaDesc: false, inContent: true, density: '1.0%' },
    },
    keywords: [{ keyword: 'lounge chair bangalore', volume: 140, position: 22, change: -2, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'modena.jpg', alt: '', status: 'missing', size: '190 KB' }],
    internalLinks: [],
    issues: [{ id: 'iss-1', severity: 'medium', title: 'Meta description too short', category: 'metadata', impact: 'SERP CTR', recommendation: 'Expand meta description.', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 72 }, { date: 'Oct 1', value: 70 }],
    rankingHistory: [{ date: 'Sep 1', value: 18 }, { date: 'Oct 1', value: 22 }],
    auditHistory: [{ id: 'aud-1', date: '4 days ago', seoHealth: 70, issueCount: 3, summary: 'Needs descriptive meta updates.' }],
  },
  {
    id: 'solomon-dining-chair-set',
    clientId: 'wexley',
    title: 'Solomon Dining Chair Set',
    url: '/products/solomon-dining-chair-set',
    liveUrl: 'https://wexley.in/collections/dining/solomon-dining-chair-set',
    category: 'Dining',
    seoHealth: 88,
    healthTier: 'healthy',
    mainKeyword: 'dining chairs wooden',
    currentPosition: 7,
    previousPosition: 9,
    bestPosition: 6,
    searchVolume: 190,
    issueCount: 1,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: '3 days ago',
    lastAuditedCategory: 'last_7_days',
    breakdown: { metadata: 92, content: 88, images: 85, internalLinks: 80, technical: 95 },
    seoFields: {
      seoTitle: { value: 'Solomon Solid Oak Wooden Dining Chairs (Set of 2) | Wexley', length: 58, max: 60, status: 'good' },
      metaDescription: { value: 'Ergonomic bentwood backrest dining chairs in natural oak finish with padded seats for modern Bangalore dining rooms.', length: 117, max: 160, status: 'good' },
      h1: { value: 'Solomon Dining Chair Set', status: 'good' },
      canonicalUrl: { value: 'https://wexley.in/collections/dining/solomon-dining-chair-set', status: 'good', isSelfCanonical: true },
      productUrl: { value: '/products/solomon-dining-chair-set', status: 'good' },
      wordCount: { value: 490, recommendedMin: 300, status: 'good' },
      structuredData: { detected: true, schemaType: 'Product', status: 'good' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: true, inH1: true, inMetaDesc: true, inContent: true, density: '1.8%' },
    },
    keywords: [{ keyword: 'dining chairs wooden', volume: 190, position: 7, change: 2, intent: 'commercial' }],
    images: [{ id: 'img-1', file: 'solomon-oak.jpg', alt: 'Solomon wooden dining chair set in natural oak', status: 'optimized', size: '135 KB' }],
    internalLinks: [{ id: 'link-1', sourcePage: '/collections/dining', anchorText: 'Solomon Chairs', target: '/products/solomon-dining-chair-set', type: 'inbound', status: 'active' }],
    issues: [{ id: 'iss-1', severity: 'low', title: 'Consider adding FAQ schema for assembly details', category: 'technical', impact: 'SERP real estate', recommendation: 'Add FAQ schema markup.', status: 'open' }],
    healthHistory: [{ date: 'Sep 1', value: 84 }, { date: 'Oct 2', value: 88 }],
    rankingHistory: [{ date: 'Sep 1', value: 11 }, { date: 'Oct 2', value: 7 }],
    auditHistory: [{ id: 'aud-1', date: '3 days ago', seoHealth: 88, issueCount: 1, summary: 'Strong ranking performance.' }],
  },
  // UNAUDITED PRODUCTS (Testing not-audited state)
  {
    id: 'velvet-storage-ottoman',
    clientId: 'wexley',
    title: 'Velvet Storage Ottoman',
    url: '/products/velvet-storage-ottoman',
    liveUrl: 'https://wexley.in/collections/ottomans/velvet-storage-ottoman',
    category: 'Ottomans',
    seoHealth: null,
    healthTier: 'not_audited',
    mainKeyword: null,
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    searchVolume: null,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Never',
    lastAuditedCategory: 'never',
    breakdown: { metadata: 0, content: 0, images: 0, internalLinks: 0, technical: 0 },
    seoFields: {
      seoTitle: { value: 'Velvet Storage Ottoman', length: 22, max: 60, status: 'needs_improvement' },
      metaDescription: { value: '', length: 0, max: 160, status: 'missing' },
      h1: { value: 'Velvet Storage Ottoman', status: 'good' },
      canonicalUrl: { value: '', status: 'missing', isSelfCanonical: false },
      productUrl: { value: '/products/velvet-storage-ottoman', status: 'good' },
      wordCount: { value: 65, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [],
    images: [],
    internalLinks: [],
    issues: [],
    healthHistory: [],
    rankingHistory: [],
    auditHistory: [],
  },
  {
    id: 'haven-velvet-bed',
    clientId: 'wexley',
    title: 'Haven Velvet Bed',
    url: '/products/haven-velvet-bed',
    liveUrl: 'https://wexley.in/collections/beds/haven-velvet-bed',
    category: 'Beds',
    seoHealth: null,
    healthTier: 'not_audited',
    mainKeyword: null,
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    searchVolume: null,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Never',
    lastAuditedCategory: 'never',
    breakdown: { metadata: 0, content: 0, images: 0, internalLinks: 0, technical: 0 },
    seoFields: {
      seoTitle: { value: 'Haven Velvet Bed Frame', length: 22, max: 60, status: 'needs_improvement' },
      metaDescription: { value: '', length: 0, max: 160, status: 'missing' },
      h1: { value: 'Haven Velvet Bed', status: 'good' },
      canonicalUrl: { value: '', status: 'missing', isSelfCanonical: false },
      productUrl: { value: '/products/haven-velvet-bed', status: 'good' },
      wordCount: { value: 80, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [],
    images: [],
    internalLinks: [],
    issues: [],
    healthHistory: [],
    rankingHistory: [],
    auditHistory: [],
  },
  {
    id: 'capri-boucle-ottoman',
    clientId: 'wexley',
    title: 'Capri Boucle Ottoman',
    url: '/products/capri-boucle-ottoman',
    liveUrl: 'https://wexley.in/collections/ottomans/capri-boucle-ottoman',
    category: 'Ottomans',
    seoHealth: null,
    healthTier: 'not_audited',
    mainKeyword: null,
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    searchVolume: null,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Never',
    lastAuditedCategory: 'never',
    breakdown: { metadata: 0, content: 0, images: 0, internalLinks: 0, technical: 0 },
    seoFields: {
      seoTitle: { value: 'Capri Boucle Ottoman', length: 20, max: 60, status: 'needs_improvement' },
      metaDescription: { value: '', length: 0, max: 160, status: 'missing' },
      h1: { value: 'Capri Boucle Ottoman', status: 'good' },
      canonicalUrl: { value: '', status: 'missing', isSelfCanonical: false },
      productUrl: { value: '/products/capri-boucle-ottoman', status: 'good' },
      wordCount: { value: 50, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [],
    images: [],
    internalLinks: [],
    issues: [],
    healthHistory: [],
    rankingHistory: [],
    auditHistory: [],
  },
  {
    id: 'astoria-queen-bed',
    clientId: 'wexley',
    title: 'Astoria Queen Bed',
    url: '/products/astoria-queen-bed',
    liveUrl: 'https://wexley.in/collections/beds/astoria-queen-bed',
    category: 'Beds',
    seoHealth: null,
    healthTier: 'not_audited',
    mainKeyword: null,
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    searchVolume: null,
    issueCount: 0,
    criticalIssueCount: 0,
    highIssueCount: 0,
    lastAuditedAt: 'Never',
    lastAuditedCategory: 'never',
    breakdown: { metadata: 0, content: 0, images: 0, internalLinks: 0, technical: 0 },
    seoFields: {
      seoTitle: { value: 'Astoria Queen Size Bed', length: 22, max: 60, status: 'needs_improvement' },
      metaDescription: { value: '', length: 0, max: 160, status: 'missing' },
      h1: { value: 'Astoria Queen Bed', status: 'good' },
      canonicalUrl: { value: '', status: 'missing', isSelfCanonical: false },
      productUrl: { value: '/products/astoria-queen-bed', status: 'good' },
      wordCount: { value: 95, recommendedMin: 300, status: 'too_short' },
      structuredData: { detected: false, schemaType: 'None', status: 'missing' },
      indexability: { isIndexable: true, status: 'good' },
      primaryKeywordUsage: { inTitle: false, inH1: false, inMetaDesc: false, inContent: false, density: '0.0%' },
    },
    keywords: [],
    images: [],
    internalLinks: [],
    issues: [],
    healthHistory: [],
    rankingHistory: [],
    auditHistory: [],
  },
];
