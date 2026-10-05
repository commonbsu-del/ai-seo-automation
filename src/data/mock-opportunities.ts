export type OpportunityPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type OpportunityType =
  | 'Keyword'
  | 'Content'
  | 'Product SEO'
  | 'Internal Linking'
  | 'Competitor Gap'
  | 'Ranking'
  | 'Technical';

export type OpportunitySourceAgent =
  | 'Keyword Intelligence'
  | 'Rank Checker'
  | 'Product SEO'
  | 'Competitor Intelligence'
  | 'SEO Manager'
  | 'Technical SEO'
  | 'Content Intelligence';

export type OpportunityStatus =
  | 'New'
  | 'Reviewed'
  | 'Planned'
  | 'Task Created'
  | 'In Progress'
  | 'Completed'
  | 'Dismissed';

export type OpportunityEntityType =
  | 'Keyword'
  | 'Product'
  | 'Collection'
  | 'Page'
  | 'Competitor'
  | 'URL'
  | 'Cluster'
  | 'Site';

export interface OpportunityItem {
  id: string;
  title: string;
  subtitle?: string;
  priority: OpportunityPriority;
  type: OpportunityType;
  entityType: OpportunityEntityType;
  entityLabel: string;
  entityUrl?: string;
  potential: string; // Type-adapted metric string e.g. "24.6K search demand", "Top 10 potential", "5 issues affected"
  sourceAgent: OpportunitySourceAgent;
  status: OpportunityStatus;
  updatedAt: string;
  createdAt: string;
  completedAt?: string;
  dismissReason?: string;
}

export interface OpportunityRelatedKeyword {
  keyword: string;
  volume: number;
  difficulty: number;
  currentPosition: number | null; // null = Not Ranking
  intent: 'Commercial' | 'Informational' | 'Transactional' | 'Navigational';
}

export interface OpportunityEvidenceItem {
  category: 'Ranking Evidence' | 'Keyword Evidence' | 'Page Evidence' | 'Competitor Evidence' | 'Technical Evidence';
  title: string;
  description: string;
  items: { label: string; value: string }[];
}

export interface OpportunityRelatedFinding {
  type: 'Ranking Drop' | 'Product Issue' | 'Competitor Gap' | 'Internal Link Deficit' | 'Technical Anomaly';
  title: string;
  detail: string;
  href?: string;
}

export interface OpportunityDetailData {
  opportunity: OpportunityItem;
  whyItExists: string;
  recommendation: {
    summary: string;
    focusPoints: string[];
    suggestedTaskTitle: string;
    suggestedTaskDescription: string;
  };
  metrics: {
    label: string;
    value: string;
    subtext?: string;
  }[];
  evidence: OpportunityEvidenceItem[];
  relatedKeywords: OpportunityRelatedKeyword[];
  relatedFindings: OpportunityRelatedFinding[];
}

export const WEXLEY_OPPORTUNITIES_KPIS = {
  total: 42,
  critical: 3,
  high: 12,
  medium: 19,
  low: 8,
  completed: 8,
  open: 34,
};

export const MOCK_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'optimize-sofa-bed-collection',
    title: 'Optimize Sofa Bed Collection',
    subtitle: 'Sofa Beds · Existing collection page',
    priority: 'High',
    type: 'Keyword',
    entityType: 'Collection',
    entityLabel: 'Sofa Bed Collection',
    entityUrl: '/collections/sofa-bed',
    potential: '24.6K search demand',
    sourceAgent: 'Keyword Intelligence',
    status: 'New',
    updatedAt: 'Today, 11:20 AM',
    createdAt: '2026-10-05',
  },
  {
    id: 'improve-linea-product-seo',
    title: 'Improve Linea Product SEO',
    subtitle: 'Linea Luxury Sofa · 5 active SEO health issues',
    priority: 'Critical',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: 'Linea Luxury Sofa',
    entityUrl: '/products/linea-luxury-sofa',
    potential: '5 issues affected',
    sourceAgent: 'Product SEO',
    status: 'New',
    updatedAt: 'Today, 10:30 AM',
    createdAt: '2026-10-05',
  },
  {
    id: 'recover-ranking-drop-sofa-bed-bangalore',
    title: 'Recover Ranking Drop for sofa bed bangalore',
    subtitle: 'High-intent commercial query dropped #11 → #15',
    priority: 'Critical',
    type: 'Ranking',
    entityType: 'Keyword',
    entityLabel: 'sofa bed bangalore',
    entityUrl: '/collections/sofa-bed',
    potential: '4 positions lost',
    sourceAgent: 'Rank Checker',
    status: 'In Progress',
    updatedAt: 'Today, 09:45 AM',
    createdAt: '2026-10-04',
  },
  {
    id: 'target-competitor-gap-luxury-sectional',
    title: 'Target Competitor Gap: luxury sectional sofa bangalore',
    subtitle: 'Estre ranks #5; Wexley unranked in Top 100',
    priority: 'High',
    type: 'Competitor Gap',
    entityType: 'Competitor',
    entityLabel: 'Estre / Sectional Sofas',
    entityUrl: '/collections/luxury-sectional-sofas',
    potential: '1.9K search demand',
    sourceAgent: 'Competitor Intelligence',
    status: 'New',
    updatedAt: 'Today, 08:30 AM',
    createdAt: '2026-10-05',
  },
  {
    id: 'build-luxury-sofa-bangalore-cluster',
    title: 'Build Luxury Sofa Bangalore Content Cluster',
    subtitle: 'Create supporting editorial cluster for primary head term',
    priority: 'High',
    type: 'Content',
    entityType: 'Cluster',
    entityLabel: 'Luxury Sofa Cluster',
    entityUrl: '/collections/luxury-sofa-bangalore',
    potential: '38.2K search demand',
    sourceAgent: 'Content Intelligence',
    status: 'Planned',
    updatedAt: 'Yesterday',
    createdAt: '2026-10-03',
  },
  {
    id: 'strengthen-internal-links-silas-sofa',
    title: 'Strengthen Internal Links to Silas L Shape Sofa',
    subtitle: 'High-margin priority product has only 1 incoming in-content link',
    priority: 'High',
    type: 'Internal Linking',
    entityType: 'Product',
    entityLabel: 'Silas L Shape Sofa',
    entityUrl: '/products/silas-l-shape-sofa',
    potential: '6 links missing',
    sourceAgent: 'SEO Manager',
    status: 'New',
    updatedAt: 'Yesterday',
    createdAt: '2026-10-04',
  },
  {
    id: 'resolve-multiple-urls-custom-sofa',
    title: 'Resolve Multiple URLs Ranking for Same Keyword',
    subtitle: 'Keyword cannibalization on "custom sofa bangalore" between product and page',
    priority: 'Critical',
    type: 'Technical',
    entityType: 'Keyword',
    entityLabel: 'custom sofa bangalore',
    entityUrl: '/pages/custom-sofas-bespoke',
    potential: 'Cannibalization resolved',
    sourceAgent: 'Technical SEO',
    status: 'Task Created',
    updatedAt: 'Yesterday',
    createdAt: '2026-10-03',
  },
  {
    id: 'improve-collection-metadata-l-shape',
    title: 'Improve Collection Metadata for L Shape Sofas',
    subtitle: 'SERP title and description lack localized intent modifiers',
    priority: 'Medium',
    type: 'Content',
    entityType: 'Collection',
    entityLabel: 'L Shape Sofa Collection',
    entityUrl: '/collections/l-shape-sofa',
    potential: 'Top 10 potential',
    sourceAgent: 'Keyword Intelligence',
    status: 'Task Created',
    updatedAt: '2 days ago',
    createdAt: '2026-10-02',
  },
  {
    id: 'investigate-top-10-exit-premium-sofa',
    title: 'Investigate Top 10 Exit for premium sofa bangalore',
    subtitle: 'Dropped from position #8 down to #14 following competitor refresh',
    priority: 'High',
    type: 'Ranking',
    entityType: 'Keyword',
    entityLabel: 'premium sofa bangalore',
    entityUrl: '/collections/premium-sofas',
    potential: '6 positions lost',
    sourceAgent: 'Rank Checker',
    status: 'In Progress',
    updatedAt: '2 days ago',
    createdAt: '2026-10-02',
  },
  {
    id: 'fix-missing-alt-text-priority-products',
    title: 'Fix Missing ALT Text Across Priority Products',
    subtitle: '12 catalog hero product images missing descriptive descriptive ALT tags',
    priority: 'Medium',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: '12 Catalog Products',
    entityUrl: '/products',
    potential: '28 images affected',
    sourceAgent: 'Product SEO',
    status: 'Reviewed',
    updatedAt: '3 days ago',
    createdAt: '2026-10-01',
  },
  {
    id: 'create-internal-links-blogs-to-collections',
    title: 'Create Internal Links from Blog Content to Sofa Collections',
    subtitle: '4 high-traffic informational guides lack contextual product category anchors',
    priority: 'Medium',
    type: 'Internal Linking',
    entityType: 'Page',
    entityLabel: '4 Blog Guides',
    entityUrl: '/blog',
    potential: '8 links missing',
    sourceAgent: 'Content Intelligence',
    status: 'Reviewed',
    updatedAt: '3 days ago',
    createdAt: '2026-10-01',
  },
  {
    id: 'improve-product-description-depth-milano',
    title: 'Improve Product Description Depth for Milano 3 Seater',
    subtitle: 'Product copy is under 120 words and lacks structured dimension details',
    priority: 'Low',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: 'Milano 3 Seater',
    entityUrl: '/products/milano-3-seater-sofa',
    potential: 'Content depth thin',
    sourceAgent: 'Product SEO',
    status: 'New',
    updatedAt: '4 days ago',
    createdAt: '2026-09-30',
  },
  {
    id: 'address-low-ctr-custom-sofa',
    title: 'Address Low CTR for custom sofa bangalore',
    subtitle: 'Ranking position #6 achieves only 1.2% CTR versus industry baseline 3.8%',
    priority: 'Medium',
    type: 'Ranking',
    entityType: 'Keyword',
    entityLabel: 'custom sofa bangalore',
    entityUrl: '/pages/custom-sofas-bespoke',
    potential: 'Ranking upside',
    sourceAgent: 'Rank Checker',
    status: 'Reviewed',
    updatedAt: '4 days ago',
    createdAt: '2026-09-29',
  },
  {
    id: 'add-faq-content-sofa-bed-collection',
    title: 'Add FAQ Content to Sofa Bed Collection',
    subtitle: 'Rich snippet schema and user questions added to collection footer',
    priority: 'Medium',
    type: 'Content',
    entityType: 'Collection',
    entityLabel: 'Sofa Bed Collection',
    entityUrl: '/collections/sofa-bed',
    potential: 'Schema potential',
    sourceAgent: 'Content Intelligence',
    status: 'Completed',
    updatedAt: '5 Oct 2026',
    createdAt: '2026-09-28',
    completedAt: '5 Oct 2026',
  },
  {
    id: 'fix-missing-canonical-recliners',
    title: 'Fix Missing Canonical on Collection Page',
    subtitle: 'Self-referencing canonical tag missing on /collections/recliners pagination',
    priority: 'Critical',
    type: 'Technical',
    entityType: 'URL',
    entityLabel: '/collections/recliners',
    entityUrl: '/collections/recliners',
    potential: '1 page affected',
    sourceAgent: 'Technical SEO',
    status: 'Completed',
    updatedAt: '4 Oct 2026',
    createdAt: '2026-09-27',
    completedAt: '4 Oct 2026',
  },
  {
    id: 'target-modular-curved-sofa-gap',
    title: 'Target Competitor Gap: modular curved sofa',
    subtitle: 'Estre captured Top 10 rank with new collection; Wexley has no landing URL',
    priority: 'High',
    type: 'Competitor Gap',
    entityType: 'Competitor',
    entityLabel: 'Estre / Curved Sofas',
    entityUrl: '/collections/modular-curved-sofas',
    potential: '1.6K search demand',
    sourceAgent: 'Competitor Intelligence',
    status: 'Planned',
    updatedAt: '5 days ago',
    createdAt: '2026-09-29',
  },
  {
    id: 'add-product-review-schema-dalia',
    title: 'Add Product AggregateRating Schema to Dalia Sofa',
    subtitle: 'Valid customer reviews exist on storefront but missing JSON-LD schema',
    priority: 'Low',
    type: 'Technical',
    entityType: 'Product',
    entityLabel: 'Dalia Sofa',
    entityUrl: '/products/dalia-sofa',
    potential: 'Review stars snippet',
    sourceAgent: 'Technical SEO',
    status: 'Reviewed',
    updatedAt: '5 days ago',
    createdAt: '2026-09-28',
  },
  {
    id: 'optimize-fabric-care-informational-guide',
    title: 'Optimize Fabric Care Informational Guide',
    subtitle: 'Guide ranks #14 for "sofa maintenance guide"; competitor ranks #3',
    priority: 'Low',
    type: 'Content',
    entityType: 'Page',
    entityLabel: 'Fabric Maintenance Guide',
    entityUrl: '/blog/fabric-care-guide',
    potential: '850 search demand',
    sourceAgent: 'Keyword Intelligence',
    status: 'New',
    updatedAt: '6 days ago',
    createdAt: '2026-09-27',
  },
  {
    id: 'dismiss-clearance-outlet-duplicate',
    title: 'Canonicalize Staging Outlet Page URL',
    subtitle: 'Low relevance staging test duplicate flagged during crawl',
    priority: 'Low',
    type: 'Technical',
    entityType: 'URL',
    entityLabel: '/pages/staging-outlet',
    entityUrl: '/pages/staging-outlet',
    potential: 'Staging parameter URL',
    sourceAgent: 'Technical SEO',
    status: 'Dismissed',
    updatedAt: '1 Oct 2026',
    createdAt: '2026-09-25',
    dismissReason: 'Staging test URL deleted on server',
  },
  {
    id: 'expand-dining-furniture-secondary-cluster',
    title: 'Expand Dining Tables Supporting Keywords',
    subtitle: 'Evaluate 6-seater and marble top dining table search queries',
    priority: 'Low',
    type: 'Keyword',
    entityType: 'Collection',
    entityLabel: 'Dining Furniture Collection',
    entityUrl: '/collections/dining-tables',
    potential: '14.2K search demand',
    sourceAgent: 'Keyword Intelligence',
    status: 'New',
    updatedAt: '1 week ago',
    createdAt: '2026-09-24',
  },
];

export const PRIMARY_OPPORTUNITY_DETAIL: OpportunityDetailData = {
  opportunity: MOCK_OPPORTUNITIES[0],
  whyItExists:
    'The existing Sofa Bed collection already ranks on page two for several high-intent transactional keywords, but the page does not yet capture the full available search demand. With focused keyword/entity alignment, FAQ structured data, and internal linking from relevant living room guides, this collection has strong upside to enter the Top 10.',
  recommendation: {
    summary:
      'Optimize the existing Sofa Bed collection instead of creating another landing page to consolidate authority.',
    focusPoints: [
      'Expand collection editorial content depth with dimension guidelines and fabric specifications',
      'Integrate 6 internal links from high-authority living room and sectional sofa guides',
      'Add customer FAQ section with FAQPage JSON-LD structured schema',
      'Refine H1 and Meta title tags to include localized Bangalore commercial modifiers',
      'Ensure 100% image ALT attribute coverage across all featured sofa bed variants',
    ],
    suggestedTaskTitle: 'Optimize Sofa Bed Collection (On-Page & Schema)',
    suggestedTaskDescription:
      'Execute on-page optimization for /collections/sofa-bed: add 300 words of editorial intro copy, implement FAQPage structured data, and add internal links from top living room guides.',
  },
  metrics: [
    { label: 'Potential Search Demand', value: '24.6K', subtext: 'Monthly queries' },
    { label: 'Avg Keyword Difficulty', value: '21 / 100', subtext: 'Low to medium KD' },
    { label: 'Current Best Rank', value: '#15', subtext: 'Page 2 ranking' },
    { label: 'Related Keywords', value: '8', subtext: 'High-intent cluster' },
    { label: 'Affected Page', value: '1 URL', subtext: '/collections/sofa-bed' },
  ],
  evidence: [
    {
      category: 'Ranking Evidence',
      title: 'Current SERP Position Deficit',
      description: 'Primary head term is stranded on page two after a recent 4-position drop.',
      items: [
        { label: 'Primary Keyword', value: 'sofa bed bangalore' },
        { label: 'Current Rank', value: '#15' },
        { label: 'Previous Rank', value: '#11' },
        { label: 'Ranking URL', value: '/collections/sofa-bed' },
      ],
    },
    {
      category: 'Keyword Evidence',
      title: 'Untapped Cluster Search Demand',
      description: 'High-volume secondary transactional terms currently have zero Wexley index coverage.',
      items: [
        { label: 'sofa bed under 5000', value: '8.1K vol · KD 34 (Unranked)' },
        { label: 'foldable sofa bed online', value: '8.4K vol · KD 18 (Unranked)' },
        { label: 'sofa cum bed price in bangalore', value: '3.7K vol · KD 14 (Unranked)' },
      ],
    },
    {
      category: 'Page Evidence',
      title: 'On-Page Content & Linking Profile',
      description: 'Existing collection page lacks editorial depth and incoming internal authority flow.',
      items: [
        { label: 'Content Word Count', value: '84 words (thin)' },
        { label: 'Incoming Internal Links', value: '2 links' },
        { label: 'Structured Schema', value: 'ItemList only (missing FAQPage)' },
      ],
    },
    {
      category: 'Competitor Evidence',
      title: 'Estre SERP Benchmark',
      description: 'Competitor Estre currently captures Page 1 ranking for 3 terms in this cluster.',
      items: [
        { label: 'Estre Rank', value: '#4 on Page 1' },
        { label: 'Estre Landing Page', value: '/collections/luxury-sofas-bangalore' },
        { label: 'Competitor Content', value: '450 words + FAQs' },
      ],
    },
  ],
  relatedKeywords: [
    {
      keyword: 'sofa bed bangalore',
      volume: 4400,
      difficulty: 18,
      currentPosition: 15,
      intent: 'Transactional',
    },
    {
      keyword: 'sofa bed under 5000',
      volume: 8100,
      difficulty: 34,
      currentPosition: null,
      intent: 'Commercial',
    },
    {
      keyword: 'foldable sofa bed online',
      volume: 8400,
      difficulty: 18,
      currentPosition: null,
      intent: 'Commercial',
    },
    {
      keyword: 'wooden sofa bed design',
      volume: 2200,
      difficulty: 20,
      currentPosition: 24,
      intent: 'Commercial',
    },
    {
      keyword: 'sofa cum bed price in bangalore',
      volume: 3700,
      difficulty: 14,
      currentPosition: null,
      intent: 'Transactional',
    },
  ],
  relatedFindings: [
    {
      type: 'Ranking Drop',
      title: 'sofa bed bangalore dropped #11 → #15',
      detail: 'Observed 3 days ago in automated daily SERP check.',
      href: '/rankings',
    },
    {
      type: 'Product Issue',
      title: 'Missing internal links from living room categories',
      detail: 'Identified during collection authority crawl.',
      href: '/products',
    },
    {
      type: 'Competitor Gap',
      title: 'Estre ranks Top 10 for related sofa bed queries',
      detail: 'Competitor holds position #4 with enriched collection page.',
      href: '/competitors/estre',
    },
  ],
};

export function getOpportunityDetailById(id: string): OpportunityDetailData | null {
  if (id === 'optimize-sofa-bed-collection' || id === PRIMARY_OPPORTUNITY_DETAIL.opportunity.id) {
    return PRIMARY_OPPORTUNITY_DETAIL;
  }

  const found = MOCK_OPPORTUNITIES.find((o) => o.id === id);
  if (!found) {
    return null;
  }

  return {
    opportunity: found,
    whyItExists: `The opportunity "${found.title}" was identified by ${found.sourceAgent} targeting ${found.entityLabel}. Analysis indicates notable upside (${found.potential}) through structured SEO improvements.`,
    recommendation: {
      summary: `Execute focused optimization for ${found.entityLabel} to capture available upside without disrupting existing indexing.`,
      focusPoints: [
        `Address core signals flagged by ${found.sourceAgent}`,
        `Align on-page content and metadata with high-intent target entities`,
        'Verify technical crawlability, canonical integrity, and structured schema',
        'Review internal linking structure to boost target page authority',
      ],
      suggestedTaskTitle: found.title,
      suggestedTaskDescription: `Implement recommended updates for ${found.entityLabel}: resolve identified deficiencies and measure rank/traffic progression.`,
    },
    metrics: [
      { label: 'Estimated Impact', value: found.potential, subtext: 'Target potential' },
      { label: 'Priority Tier', value: found.priority, subtext: 'Urgency indicator' },
      { label: 'Affected Entity', value: found.entityLabel, subtext: found.entityType },
      { label: 'Source Specialist', value: found.sourceAgent, subtext: 'Detection agent' },
      { label: 'Current Status', value: found.status, subtext: 'Workflow state' },
    ],
    evidence: [
      {
        category: 'Keyword Evidence',
        title: 'Primary Signal Analysis',
        description: `Direct detection by ${found.sourceAgent} regarding ${found.entityLabel}.`,
        items: [
          { label: 'Target Entity', value: found.entityLabel },
          { label: 'Entity Type', value: found.entityType },
          { label: 'Potential Metric', value: found.potential },
          { label: 'Detected Date', value: found.createdAt },
        ],
      },
      {
        category: 'Page Evidence',
        title: 'Target URL Mapping',
        description: 'Target destination for this recommended opportunity.',
        items: [
          { label: 'Destination URL', value: found.entityUrl || '—' },
          { label: 'Current State', value: found.status },
          { label: 'Last Evaluated', value: found.updatedAt },
        ],
      },
    ],
    relatedKeywords: [
      {
        keyword: `${found.entityLabel.toLowerCase()} online`,
        volume: 2400,
        difficulty: 24,
        currentPosition: found.priority === 'Critical' ? 18 : null,
        intent: 'Commercial',
      },
      {
        keyword: `best ${found.entityLabel.toLowerCase()} bangalore`,
        volume: 1800,
        difficulty: 19,
        currentPosition: 12,
        intent: 'Transactional',
      },
    ],
    relatedFindings: [
      {
        type: found.type === 'Ranking' ? 'Ranking Drop' : found.type === 'Product SEO' ? 'Product Issue' : 'Competitor Gap',
        title: found.subtitle || found.title,
        detail: `Flagged by ${found.sourceAgent} during automated assessment.`,
        href: found.entityUrl ? found.entityUrl : undefined,
      },
    ],
  };
}

