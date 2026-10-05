export type ApprovalPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Edited';

export type ApprovalChangeType =
  | 'SEO Title'
  | 'Meta Description'
  | 'Product Content'
  | 'Collection Content'
  | 'Image ALT Text'
  | 'Internal Link'
  | 'Canonical'
  | 'Schema'
  | 'Redirect'
  | 'Technical SEO'
  | 'Keyword Target';

export type ApprovalEntityType =
  | 'Product'
  | 'Collection'
  | 'Page'
  | 'URL'
  | 'Keyword'
  | 'Site';

export interface ApprovalItem {
  id: string;
  title: string;
  changeType: ApprovalChangeType;
  priority: ApprovalPriority;
  status: ApprovalStatus;
  entityType: ApprovalEntityType;
  entityLabel: string;
  entityUrl?: string;
  requestedBy: string; // e.g. "Product SEO Agent", "Technical SEO", "SEO Manager"
  requestedAt: string;
  currentValue: string;
  recommendedValue: string;
  diffHighlight?: {
    currentHighlight?: string;
    recommendedHighlight?: string;
  };
  whyThisChange: string;
  evidence: {
    label: string;
    value: string;
  }[];
  relatedTaskId?: string;
  relatedTaskTitle?: string;
  approvedBy?: string;
  approvedAt?: string;
  implementationStatus?: 'Pending Implementation';
  rejectedBy?: string;
  rejectedAt?: string;
  rejectReason?: string;
  rejectNote?: string;
  editedValue?: string;
  editedNote?: string;
}

export const WEXLEY_APPROVAL_KPIS = {
  pending: 8,
  approved: 21,
  rejected: 4,
  edited: 3,
  criticalPending: 2,
};

export const MOCK_APPROVALS: ApprovalItem[] = [
  {
    id: 'app-linea-title',
    title: 'Improve Linea SEO Title',
    changeType: 'SEO Title',
    priority: 'High',
    status: 'Pending',
    entityType: 'Product',
    entityLabel: 'Linea Luxury Sofa',
    entityUrl: '/products/linea-luxury-sofa',
    requestedBy: 'Product SEO Agent',
    requestedAt: 'Today, 10:45 AM',
    currentValue: 'Linea Luxury Sofa | Premium Furniture',
    recommendedValue: 'Linea Luxury Sofa with Side Table | Wexley',
    diffHighlight: {
      currentHighlight: '| Premium Furniture',
      recommendedHighlight: 'with Side Table | Wexley',
    },
    whyThisChange:
      "The existing title does not clearly communicate the product's differentiating side-table feature and does not align well with the primary keyword 'luxury sofa with side table bangalore'.",
    evidence: [
      { label: 'Main Keyword', value: 'luxury sofa with side table bangalore' },
      { label: 'Current Position', value: '#15' },
      { label: 'Search Volume', value: '2.4K / mo' },
      { label: 'SEO Health', value: '76 / 100' },
      { label: 'Source', value: 'Product SEO Audit' },
    ],
    relatedTaskId: 'rewrite-linea-seo-title',
    relatedTaskTitle: 'Rewrite Linea SEO Title and Meta Description',
  },
  {
    id: 'app-alt-text-linea',
    title: 'Add ALT Text to Linea Product Gallery Images',
    changeType: 'Image ALT Text',
    priority: 'High',
    status: 'Pending',
    entityType: 'Product',
    entityLabel: 'Linea Luxury Sofa (7 Images)',
    entityUrl: '/products/linea-luxury-sofa',
    requestedBy: 'Product SEO Agent',
    requestedAt: 'Today, 11:15 AM',
    currentValue: 'IMG_4821.jpg, IMG_4822.jpg (No alt attributes defined)',
    recommendedValue:
      'Front angle view of Linea Luxury Sofa with integrated oak side table; Top-grain camel leather upholstery texture detail; Side view showing built-in electrical outlet slot',
    diffHighlight: {
      currentHighlight: 'No alt attributes defined',
      recommendedHighlight: 'Descriptive keyword-rich image alternative attributes',
    },
    whyThisChange:
      'All 7 product gallery images currently fail Google Image accessibility checks and miss transactional image search visibility.',
    evidence: [
      { label: 'Affected Assets', value: '7 gallery photos' },
      { label: 'Audit Issue', value: 'Missing ALT text (Severity: High)' },
      { label: 'Image Search Upside', value: '+18% visual query reach' },
    ],
    relatedTaskId: 'fix-linea-image-alt-text',
    relatedTaskTitle: 'Fix Linea Image ALT Text Across Variants',
  },
  {
    id: 'app-canonical-l-shape',
    title: 'Update Canonical URL on Filtered Collection Pages',
    changeType: 'Canonical',
    priority: 'Critical',
    status: 'Pending',
    entityType: 'URL',
    entityLabel: '/collections/l-shape-sofas?color=tan',
    entityUrl: '/collections/l-shape-sofas',
    requestedBy: 'Technical SEO Agent',
    requestedAt: 'Today, 9:30 AM',
    currentValue: '<link rel="canonical" href="https://wexley.in/collections/l-shape-sofas?color=tan" />',
    recommendedValue: '<link rel="canonical" href="https://wexley.in/collections/l-shape-sofas" />',
    diffHighlight: {
      currentHighlight: '?color=tan',
      recommendedHighlight: '(Stripped parameter to master collection URL)',
    },
    whyThisChange:
      'Faceted navigation parameters are creating self-referencing canonical duplicates, diluting ranking equity across 14 indexable filter permutations.',
    evidence: [
      { label: 'Affected URLs', value: '14 faceted URLs' },
      { label: 'Duplicate Risk', value: 'High index fragmentation' },
      { label: 'Detected By', value: 'Automated Crawl Audit SEO-13' },
    ],
    relatedTaskId: 'fix-collection-canonical-issue',
    relatedTaskTitle: 'Fix Missing Canonical on Collection Filter URLs',
  },
  {
    id: 'app-internal-link-silas',
    title: 'Add Contextual Internal Link to Silas L Shape Sofa',
    changeType: 'Internal Link',
    priority: 'Medium',
    status: 'Pending',
    entityType: 'Product',
    entityLabel: 'Silas L Shape Sofa',
    entityUrl: '/products/silas-l-shape-sofa',
    requestedBy: 'SEO Manager',
    requestedAt: 'Yesterday',
    currentValue: 'Anchor text: "read more about our couches" (points to /collections/all)',
    recommendedValue:
      'Anchor text: "handcrafted Silas modular L shape sofa" (points to /products/silas-l-shape-sofa)',
    diffHighlight: {
      currentHighlight: '"read more about our couches" -> /collections/all',
      recommendedHighlight: '"handcrafted Silas modular L shape sofa" -> /products/silas-l-shape-sofa',
    },
    whyThisChange:
      'Redirects internal link juice from low-value generic anchors to the high-margin Silas hero product page.',
    evidence: [
      { label: 'Source Article', value: '/blog/luxury-sofa-guide' },
      { label: 'Target Product', value: 'Silas L Shape Sofa' },
      { label: 'PageRank Flow', value: '+3 contextual equity' },
    ],
    relatedTaskId: 'strengthen-internal-links-silas',
    relatedTaskTitle: 'Strengthen Internal Links to Silas L Shape Sofa',
  },
  {
    id: 'app-faq-sofa-bed',
    title: 'Add FAQ Section & JSON-LD to Sofa Bed Collection',
    changeType: 'Schema',
    priority: 'High',
    status: 'Pending',
    entityType: 'Collection',
    entityLabel: 'Sofa Bed Collection',
    entityUrl: '/collections/sofa-bed',
    requestedBy: 'Keyword Intelligence',
    requestedAt: 'Yesterday',
    currentValue: 'No structured FAQ data present on collection page.',
    recommendedValue:
      'FAQPage schema containing 4 validated queries: "What are standard sofa bed dimensions?", "Is mattress included?", "How does delivery work in Bangalore?", "What is warranty period?"',
    diffHighlight: {
      currentHighlight: 'No structured FAQ data',
      recommendedHighlight: '4 structured Q&A pairs with JSON-LD schema',
    },
    whyThisChange:
      'SERP competitor Estre currently captures rich answer snippet blocks; adding FAQ schema positions Wexley for position zero expansion.',
    evidence: [
      { label: 'Head Term', value: 'sofa bed bangalore (#15)' },
      { label: 'Snippet Eligibility', value: 'Google Rich Results FAQPage' },
      { label: 'Target Search Upside', value: '24.6K cluster' },
    ],
    relatedTaskId: 'add-faqs-to-sofa-bed-collection',
    relatedTaskTitle: 'Add FAQs and JSON-LD to Sofa Bed Collection',
  },
  {
    id: 'app-milano-title',
    title: 'Update Milano 3-Seater SEO Title & Meta Description',
    changeType: 'SEO Title',
    priority: 'Medium',
    status: 'Pending',
    entityType: 'Product',
    entityLabel: 'Milano 3 Seater Sofa',
    entityUrl: '/products/milano-3-seater',
    requestedBy: 'Product SEO Agent',
    requestedAt: '2 days ago',
    currentValue: 'Milano 3 Seater - Buy Online | Wexley Furniture',
    recommendedValue: 'Milano 3 Seater Italian Leather Sofa | Wexley Bangalore',
    diffHighlight: {
      currentHighlight: '- Buy Online | Wexley Furniture',
      recommendedHighlight: 'Italian Leather Sofa | Wexley Bangalore',
    },
    whyThisChange:
      'High transactional intent queries in Bangalore specifically search for leather material modifiers that are missing from current title tag.',
    evidence: [
      { label: 'Keyword Target', value: 'leather 3 seater sofa bangalore' },
      { label: 'Target Volume', value: '1.8K monthly' },
      { label: 'Difficulty', value: 'KD 19' },
    ],
    relatedTaskId: 'rewrite-milano-seo-title',
    relatedTaskTitle: 'Rewrite Milano 3-Seater SEO Title and Schema',
  },
  {
    id: 'app-schema-brand-silas',
    title: 'Fix Product Schema Missing Brand & AggregateRating',
    changeType: 'Schema',
    priority: 'Critical',
    status: 'Pending',
    entityType: 'Product',
    entityLabel: 'Silas L Shape Sofa',
    entityUrl: '/products/silas-l-shape-sofa',
    requestedBy: 'Technical SEO Agent',
    requestedAt: '3 days ago',
    currentValue: 'Schema warnings: "brand" field missing, "aggregateRating" field omitted in Product schema',
    recommendedValue:
      '"brand": { "@type": "Brand", "name": "Wexley" }, "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.8", "reviewCount": "34" }',
    diffHighlight: {
      currentHighlight: 'Missing brand & rating fields',
      recommendedHighlight: 'Complete Schema.org Product structured validation',
    },
    whyThisChange:
      'Google Merchant Center and Google Search Console have flagged 2 non-critical schema warnings that inhibit rich snippet stars in search results.',
    evidence: [
      { label: 'GSC Status', value: 'Warning: Missing field "brand"' },
      { label: 'Store Reviews', value: '34 verified customer ratings' },
    ],
  },
  {
    id: 'app-target-keyword-custom-sofa',
    title: 'Align Target Keyword Entity for Custom Furniture Page',
    changeType: 'Keyword Target',
    priority: 'Medium',
    status: 'Pending',
    entityType: 'Page',
    entityLabel: 'Bespoke Furniture Landing',
    entityUrl: '/pages/custom-sofas',
    requestedBy: 'Keyword Intelligence',
    requestedAt: '3 days ago',
    currentValue: 'Target: "sofa makers near me" (Low commercial volume)',
    recommendedValue: 'Target: "custom sofa bangalore" (4.4K volume, transactional)',
    diffHighlight: {
      currentHighlight: '"sofa makers near me"',
      recommendedHighlight: '"custom sofa bangalore"',
    },
    whyThisChange:
      'Realigning on-page semantic focus to Bangalore-specific commercial search term with 4x greater transaction volume.',
    evidence: [
      { label: 'Current Volume', value: '800 searches/mo' },
      { label: 'Recommended Volume', value: '4,400 searches/mo' },
      { label: 'Intent Shift', value: 'Informational -> Transactional' },
    ],
  },

  // Approved tab items
  {
    id: 'app-l-shape-h1',
    title: 'Update L Shape Collection H1 Heading',
    changeType: 'Collection Content',
    priority: 'High',
    status: 'Approved',
    entityType: 'Collection',
    entityLabel: 'L Shape Sofa Collection',
    entityUrl: '/collections/l-shape-sofas',
    requestedBy: 'SEO Manager',
    requestedAt: '2 Oct 2026',
    currentValue: '<h1>Our L Shape Sofas</h1>',
    recommendedValue: '<h1>L Shape Sofas & Sectionals in Bangalore</h1>',
    diffHighlight: {
      currentHighlight: 'Our L Shape Sofas',
      recommendedHighlight: 'L Shape Sofas & Sectionals in Bangalore',
    },
    whyThisChange:
      'Added Bangalore geo-modifier and sectionals category keyword to primary H1 tag.',
    evidence: [
      { label: 'Cluster Demand', value: '18.2K searches' },
      { label: 'Previous Rank', value: '#12' },
    ],
    approvedBy: 'Akhil (Agency Admin)',
    approvedAt: 'Today, 12:30 PM',
    implementationStatus: 'Pending Implementation',
  },
  {
    id: 'app-silas-meta-desc',
    title: 'Rewrite Silas Meta Description for Search CTR',
    changeType: 'Meta Description',
    priority: 'Medium',
    status: 'Approved',
    entityType: 'Product',
    entityLabel: 'Silas L Shape Sofa',
    entityUrl: '/products/silas-l-shape-sofa',
    requestedBy: 'Product SEO Agent',
    requestedAt: '27 Sep 2026',
    currentValue:
      'Buy the Silas sofa online from Wexley. High quality furniture made for modern living rooms.',
    recommendedValue:
      'Discover the Silas L Shape Sofa. Stain-resistant fabrics, modular dimensions, and white-glove delivery across Bangalore. 10-year structural warranty included.',
    diffHighlight: {
      currentHighlight: 'High quality furniture made for modern living rooms.',
      recommendedHighlight:
        'Stain-resistant fabrics, modular dimensions, and white-glove delivery across Bangalore. 10-year structural warranty included.',
    },
    whyThisChange:
      'Elevated CTR with concrete value props (stain-resistance, 10-year warranty, Bangalore white-glove delivery).',
    evidence: [
      { label: 'SERP CTR', value: '1.4% (Below benchmark)' },
      { label: 'Projected CTR', value: '3.1%' },
    ],
    approvedBy: 'Akhil (Agency Admin)',
    approvedAt: '28 Sep 2026',
    implementationStatus: 'Pending Implementation',
  },
  {
    id: 'app-dalia-schema',
    title: 'Add AggregateRating Schema to Dalia Sofa',
    changeType: 'Schema',
    priority: 'Low',
    status: 'Approved',
    entityType: 'Product',
    entityLabel: 'Dalia Sofa',
    entityUrl: '/products/dalia-sofa',
    requestedBy: 'Technical SEO Agent',
    requestedAt: '26 Sep 2026',
    currentValue: 'No AggregateRating schema block.',
    recommendedValue: 'AggregateRating 4.9 stars from 18 verified customer purchases.',
    whyThisChange: 'Valid reviews exist on Shopify storefront; schema was missing.',
    evidence: [{ label: 'Customer Reviews', value: '18 verified' }],
    approvedBy: 'Priya (SEO Specialist)',
    approvedAt: '28 Sep 2026',
    implementationStatus: 'Pending Implementation',
  },
  {
    id: 'app-blog-internal-links',
    title: 'Add Internal Links from Blog to Luxury Sofa Collection',
    changeType: 'Internal Link',
    priority: 'Medium',
    status: 'Approved',
    entityType: 'Page',
    entityLabel: 'Living Room Styling Guide',
    entityUrl: '/blog/living-room-styling-guide',
    requestedBy: 'SEO Manager',
    requestedAt: '25 Sep 2026',
    currentValue: '0 contextual links to /collections/luxury-sofas',
    recommendedValue: '2 contextual links embedded in section 3 and section 5.',
    whyThisChange: 'Passes PageRank from ranking blog article to high-margin collection.',
    evidence: [{ label: 'Monthly Blog Views', value: '3.4K' }],
    approvedBy: 'Akhil',
    approvedAt: '26 Sep 2026',
    implementationStatus: 'Pending Implementation',
  },

  // Rejected tab items
  {
    id: 'app-clearance-redirect',
    title: 'Redirect Clearance Page to Home Page',
    changeType: 'Redirect',
    priority: 'Low',
    status: 'Rejected',
    entityType: 'URL',
    entityLabel: '/pages/clearance-outlet',
    entityUrl: '/pages/clearance-outlet',
    requestedBy: 'Technical SEO Agent',
    requestedAt: '22 Sep 2026',
    currentValue: 'Active standalone page',
    recommendedValue: '301 redirect to https://wexley.in',
    whyThisChange: 'Page had low monthly sessions.',
    evidence: [{ label: 'Sessions', value: '45 / mo' }],
    rejectedBy: 'Akhil',
    rejectedAt: '23 Sep 2026',
    rejectReason: 'Low Priority',
    rejectNote: 'Wexley merchandising team runs seasonal clearance sales on this URL every quarter.',
  },
  {
    id: 'app-delete-blog-post',
    title: 'Remove Low Traffic Blog Article: "Choosing Rugs"',
    changeType: 'Product Content',
    priority: 'Low',
    status: 'Rejected',
    entityType: 'Page',
    entityLabel: 'Rug Selection Guide',
    entityUrl: '/blog/choosing-rugs',
    requestedBy: 'Content Intelligence',
    requestedAt: '20 Sep 2026',
    currentValue: 'Published blog article',
    recommendedValue: '410 Gone / URL removal',
    whyThisChange: 'Article generated fewer than 10 organic clicks in last 90 days.',
    evidence: [{ label: '90-day clicks', value: '7' }],
    rejectedBy: 'Akhil',
    rejectedAt: '21 Sep 2026',
    rejectReason: 'Not Relevant',
    rejectNote: 'Article is part of upcoming autumn decor campaign and has backlinks from design magazines.',
  },

  // Edited tab items
  {
    id: 'app-custom-sofa-title-edited',
    title: 'Adjust Custom Sofa Collection Title Tag',
    changeType: 'SEO Title',
    priority: 'High',
    status: 'Edited',
    entityType: 'Collection',
    entityLabel: 'Custom Sofa Collection',
    entityUrl: '/collections/custom-furniture',
    requestedBy: 'Keyword Intelligence',
    requestedAt: '18 Sep 2026',
    currentValue: 'Custom Sofas & Furniture | Wexley',
    recommendedValue: 'Custom Sofa Makers in Bangalore | Bespoke Furniture Wexley',
    editedValue: 'Custom Sofas in Bangalore | Handcrafted Bespoke Sofas — Wexley',
    editedNote: 'Removed "Makers" keyword as client prefers "Handcrafted Bespoke" luxury brand positioning.',
    whyThisChange:
      'Incorporate Bangalore geo-modifier while maintaining luxury brand identity.',
    evidence: [
      { label: 'Target Search Demand', value: '4.4K queries' },
      { label: 'Current SERP Position', value: '#12' },
    ],
    approvedBy: 'Akhil',
    approvedAt: '19 Sep 2026',
    implementationStatus: 'Pending Implementation',
  },
];

export function getApprovalById(id: string): ApprovalItem | null {
  return MOCK_APPROVALS.find((a) => a.id === id) || null;
}
