export type TaskPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type TaskStatus = 'To Do' | 'In Progress' | 'Blocked' | 'Completed' | 'Cancelled';

export type TaskType =
  | 'Keyword'
  | 'Content'
  | 'Product SEO'
  | 'Internal Linking'
  | 'Competitor'
  | 'Ranking'
  | 'Technical'
  | 'Reporting'
  | 'Other';

export type TaskEntityType =
  | 'Keyword'
  | 'Product'
  | 'Collection'
  | 'Page'
  | 'Competitor'
  | 'URL'
  | 'Cluster'
  | 'Site';

export type TaskSource =
  | 'Opportunity'
  | 'SEO Manager'
  | 'Product SEO'
  | 'Keyword Intelligence'
  | 'Rank Checker'
  | 'Competitor Intelligence'
  | 'Technical SEO'
  | 'Manual';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: string; // e.g. "Akhil", "SEO Team", "Product SEO Agent", "Unassigned"
  assigneeType: 'User' | 'Agent' | 'Team' | 'Unassigned';
  type: TaskType;
  entityType: TaskEntityType;
  entityLabel: string;
  entityUrl?: string;
  source: TaskSource;
  sourceOpportunityId?: string; // Links to /opportunities/[id]
  relatedApprovalId?: string; // Links to approval drawer if applicable
  dueDate: string; // Display friendly: "Today", "Tomorrow", "8 Oct", "Overdue by 2 days", "No due date"
  dueDateRaw?: string; // ISO date for calculation/sorting
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface TaskActivityItem {
  id: string;
  timestamp: string;
  description: string;
  actor: string;
}

export interface TaskNoteItem {
  id: string;
  author: string;
  avatarText: string;
  content: string;
  timestamp: string;
}

export interface TaskDetailData {
  task: TaskItem;
  recommendation?: {
    summary: string;
    focusPoints: string[];
  };
  evidence?: {
    category: string;
    items: { label: string; value: string }[];
  }[];
  notes: TaskNoteItem[];
  activity: TaskActivityItem[];
}

export const WEXLEY_TASK_KPIS = {
  total: 23,
  todo: 7,
  inProgress: 3,
  overdue: 1,
  completed: 12,
};

export const MOCK_TASKS: TaskItem[] = [
  {
    id: 'optimize-sofa-bed-collection',
    title: 'Optimize Sofa Bed Collection',
    description:
      'Improve the existing Sofa Bed collection to capture 24.6K search demand, add FAQ schema, and recover rank from #15 to Top 10.',
    priority: 'High',
    status: 'To Do',
    assignee: 'SEO Team',
    assigneeType: 'Team',
    type: 'Keyword',
    entityType: 'Collection',
    entityLabel: 'Sofa Bed Collection',
    entityUrl: '/collections/sofa-bed',
    source: 'Opportunity',
    sourceOpportunityId: 'optimize-sofa-bed-collection',
    dueDate: '8 Oct',
    dueDateRaw: '2026-10-08',
    isOverdue: false,
    createdAt: 'Today, 11:30 AM',
    updatedAt: 'Today',
  },
  {
    id: 'fix-linea-image-alt-text',
    title: 'Fix Linea Image ALT Text Across Variants',
    description:
      'Add descriptive, keyword-rich alternative text across 7 product gallery images on Linea Luxury Sofa.',
    priority: 'High',
    status: 'To Do',
    assignee: 'Akhil',
    assigneeType: 'User',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: 'Linea Luxury Sofa',
    entityUrl: '/products/linea-luxury-sofa',
    source: 'Opportunity',
    sourceOpportunityId: 'fix-missing-alt-text-linea',
    relatedApprovalId: 'app-alt-text-linea',
    dueDate: '8 Oct',
    dueDateRaw: '2026-10-08',
    isOverdue: false,
    createdAt: 'Yesterday',
    updatedAt: 'Yesterday',
  },
  {
    id: 'rewrite-linea-seo-title',
    title: 'Rewrite Linea SEO Title and Meta Description',
    description:
      'Update product title to include key differentiator side-table feature to target "luxury sofa with side table bangalore".',
    priority: 'High',
    status: 'In Progress',
    assignee: 'Product SEO Agent',
    assigneeType: 'Agent',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: 'Linea Luxury Sofa',
    entityUrl: '/products/linea-luxury-sofa',
    source: 'Opportunity',
    sourceOpportunityId: 'improve-linea-product-seo',
    relatedApprovalId: 'app-linea-title',
    dueDate: 'Tomorrow',
    dueDateRaw: '2026-10-06',
    isOverdue: false,
    createdAt: '2 days ago',
    updatedAt: 'Today, 10:15 AM',
  },
  {
    id: 'recover-sofa-bed-ranking-drop',
    title: 'Recover sofa bed bangalore Ranking Drop',
    description:
      'Analyze competitor SERP movement and internal authority flow to recover recent 4-position ranking deficit (#11 → #15).',
    priority: 'Critical',
    status: 'In Progress',
    assignee: 'Akhil',
    assigneeType: 'User',
    type: 'Ranking',
    entityType: 'Keyword',
    entityLabel: 'sofa bed bangalore',
    entityUrl: '/collections/sofa-bed',
    source: 'Rank Checker',
    sourceOpportunityId: 'recover-ranking-drop-sofa-bed',
    dueDate: 'Overdue by 2 days',
    dueDateRaw: '2026-10-03',
    isOverdue: true,
    createdAt: '4 days ago',
    updatedAt: 'Today, 9:20 AM',
  },
  {
    id: 'review-estre-keyword-gap',
    title: 'Target Competitor Gap: luxury sectional sofa bangalore',
    description:
      'Audit competitor Estre #2 ranking page structure and build dedicated on-page semantic section on L-shape collection.',
    priority: 'High',
    status: 'In Progress',
    assignee: 'Content Team',
    assigneeType: 'Team',
    type: 'Competitor',
    entityType: 'Competitor',
    entityLabel: 'Estre Competitor Gap',
    entityUrl: '/competitors/estre',
    source: 'Competitor Intelligence',
    sourceOpportunityId: 'target-competitor-gap-luxury-sectional',
    dueDate: '10 Oct',
    dueDateRaw: '2026-10-10',
    isOverdue: false,
    createdAt: '3 days ago',
    updatedAt: 'Yesterday',
  },
  {
    id: 'fix-collection-canonical-issue',
    title: 'Fix Missing Canonical on Collection Filter URLs',
    description:
      'Filter URLs generating duplicate indexable paths. Add self-referencing canonical to base collection URL.',
    priority: 'Critical',
    status: 'Blocked',
    assignee: 'Technical SEO Agent',
    assigneeType: 'Agent',
    type: 'Technical',
    entityType: 'URL',
    entityLabel: '/collections/l-shape-sofas?color=tan',
    entityUrl: '/collections/l-shape-sofas',
    source: 'Technical SEO',
    sourceOpportunityId: 'fix-missing-canonical-collection',
    relatedApprovalId: 'app-canonical-l-shape',
    dueDate: '9 Oct',
    dueDateRaw: '2026-10-09',
    isOverdue: false,
    createdAt: '2 days ago',
    updatedAt: 'Today, 11:00 AM',
  },
  {
    id: 'strengthen-internal-links-silas',
    title: 'Strengthen Internal Links to Silas L Shape Sofa',
    description:
      'Add contextual anchors from 3 high-authority living room buying guides to pass PageRank to Silas hero product page.',
    priority: 'Medium',
    status: 'To Do',
    assignee: 'SEO Team',
    assigneeType: 'Team',
    type: 'Internal Linking',
    entityType: 'Product',
    entityLabel: 'Silas L Shape Sofa',
    entityUrl: '/products/silas-l-shape-sofa',
    source: 'Opportunity',
    sourceOpportunityId: 'strengthen-internal-links-silas',
    relatedApprovalId: 'app-internal-link-silas',
    dueDate: '12 Oct',
    dueDateRaw: '2026-10-12',
    isOverdue: false,
    createdAt: '3 days ago',
    updatedAt: '3 days ago',
  },
  {
    id: 'rewrite-milano-seo-title',
    title: 'Rewrite Milano 3-Seater SEO Title and Schema',
    description:
      'Update title tag to include Italian leather modifier and fix missing Brand schema attribute.',
    priority: 'Medium',
    status: 'To Do',
    assignee: 'Unassigned',
    assigneeType: 'Unassigned',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: 'Milano 3 Seater Sofa',
    entityUrl: '/products/milano-3-seater',
    source: 'Product SEO',
    sourceOpportunityId: 'improve-product-description-milano',
    relatedApprovalId: 'app-milano-title',
    dueDate: '14 Oct',
    dueDateRaw: '2026-10-14',
    isOverdue: false,
    createdAt: '4 days ago',
    updatedAt: '4 days ago',
  },
  {
    id: 'add-faqs-to-sofa-bed-collection',
    title: 'Add FAQs and JSON-LD to Sofa Bed Collection',
    description:
      'Implement 4 customer purchase FAQs answering dimensions, warranty, and delivery times with FAQPage schema.',
    priority: 'High',
    status: 'To Do',
    assignee: 'Content Team',
    assigneeType: 'Team',
    type: 'Content',
    entityType: 'Collection',
    entityLabel: 'Sofa Bed Collection',
    entityUrl: '/collections/sofa-bed',
    source: 'Opportunity',
    sourceOpportunityId: 'add-faq-content-sofa-bed',
    relatedApprovalId: 'app-faq-sofa-bed',
    dueDate: '11 Oct',
    dueDateRaw: '2026-10-11',
    isOverdue: false,
    createdAt: 'Yesterday',
    updatedAt: 'Yesterday',
  },
  {
    id: 'build-luxury-sofa-bangalore-cluster',
    title: 'Build Luxury Sofa Bangalore Content Cluster',
    description:
      'Create 3 supporting informational pillar articles linking to luxury sofa commercial collection.',
    priority: 'High',
    status: 'To Do',
    assignee: 'Content Team',
    assigneeType: 'Team',
    type: 'Content',
    entityType: 'Cluster',
    entityLabel: 'Luxury Sofa Cluster',
    entityUrl: '/blog/luxury-sofa-guide',
    source: 'SEO Manager',
    dueDate: '15 Oct',
    dueDateRaw: '2026-10-15',
    isOverdue: false,
    createdAt: '3 days ago',
    updatedAt: '2 days ago',
  },
  {
    id: 'resolve-cannibalization-custom-sofa',
    title: 'Resolve Multiple URLs Ranking for "custom sofa bangalore"',
    description:
      'Consolidate search authority between /custom-sofas landing page and /collections/custom-furniture.',
    priority: 'Critical',
    status: 'To Do',
    assignee: 'Akhil',
    assigneeType: 'User',
    type: 'Keyword',
    entityType: 'Keyword',
    entityLabel: 'custom sofa bangalore',
    entityUrl: '/collections/custom-furniture',
    source: 'Opportunity',
    sourceOpportunityId: 'resolve-cannibalization-custom-sofa',
    dueDate: 'Tomorrow',
    dueDateRaw: '2026-10-06',
    isOverdue: false,
    createdAt: 'Yesterday',
    updatedAt: 'Yesterday',
  },
  {
    id: 'improve-l-shape-metadata',
    title: 'Improve Collection Metadata for L Shape Sofas',
    description:
      'Include localized Bangalore modifier in meta description to target 18.2K search demand.',
    priority: 'Medium',
    status: 'Completed',
    assignee: 'Akhil',
    assigneeType: 'User',
    type: 'Product SEO',
    entityType: 'Collection',
    entityLabel: 'L Shape Sofa Collection',
    entityUrl: '/collections/l-shape-sofas',
    source: 'Opportunity',
    sourceOpportunityId: 'improve-l-shape-metadata',
    dueDate: '2 Oct',
    dueDateRaw: '2026-10-02',
    isOverdue: false,
    createdAt: '1 week ago',
    updatedAt: '2 Oct 2026',
    completedAt: '2 Oct 2026',
  },
  {
    id: 'audit-top-10-ranking-losses',
    title: 'Investigate Top 10 Exit for premium sofa bangalore',
    description:
      'Diagnose SERP loss from position #8 down to #14; review competitor backlinks and page speed metrics.',
    priority: 'High',
    status: 'Completed',
    assignee: 'SEO Team',
    assigneeType: 'Team',
    type: 'Ranking',
    entityType: 'Keyword',
    entityLabel: 'premium sofa bangalore',
    entityUrl: '/collections/premium-sofas',
    source: 'Rank Checker',
    sourceOpportunityId: 'investigate-top-10-exit-premium-sofa',
    dueDate: '3 Oct',
    dueDateRaw: '2026-10-03',
    isOverdue: false,
    createdAt: '6 days ago',
    updatedAt: '3 Oct 2026',
    completedAt: '3 Oct 2026',
  },
  {
    id: 'update-internal-links-from-blog',
    title: 'Create Internal Links from Blog Content to Sofa Collections',
    description:
      'Insert 8 contextual deep links from high-ranking sofa care guide to top collection pages.',
    priority: 'Medium',
    status: 'Completed',
    assignee: 'Content Team',
    assigneeType: 'Team',
    type: 'Internal Linking',
    entityType: 'Page',
    entityLabel: 'Living Room Styling Guide',
    entityUrl: '/blog/living-room-styling-guide',
    source: 'Opportunity',
    sourceOpportunityId: 'create-internal-links-from-blog',
    dueDate: '1 Oct',
    dueDateRaw: '2026-10-01',
    isOverdue: false,
    createdAt: '10 days ago',
    updatedAt: '1 Oct 2026',
    completedAt: '1 Oct 2026',
  },
  {
    id: 'fix-missing-h1-on-clearance-page',
    title: 'Fix Missing H1 Heading on Clearance Outlet Page',
    description:
      'Add semantic H1 tag "Clearance Luxury Furniture Bangalore" to replace decorative image header.',
    priority: 'Low',
    status: 'Completed',
    assignee: 'Technical SEO Agent',
    assigneeType: 'Agent',
    type: 'Technical',
    entityType: 'Page',
    entityLabel: 'Clearance Outlet Page',
    entityUrl: '/pages/clearance-outlet',
    source: 'Technical SEO',
    dueDate: '30 Sep',
    dueDateRaw: '2026-09-30',
    isOverdue: false,
    createdAt: '12 days ago',
    updatedAt: '30 Sep 2026',
    completedAt: '30 Sep 2026',
  },
  {
    id: 'add-product-review-schema-dalia',
    title: 'Add Product AggregateRating Schema to Dalia Sofa',
    description:
      'Enable rich star snippets in Google search results by adding AggregateRating to product JSON-LD.',
    priority: 'Low',
    status: 'Completed',
    assignee: 'Technical SEO Agent',
    assigneeType: 'Agent',
    type: 'Technical',
    entityType: 'Product',
    entityLabel: 'Dalia Sofa',
    entityUrl: '/products/dalia-sofa',
    source: 'Technical SEO',
    sourceOpportunityId: 'add-product-review-schema-dalia',
    dueDate: '28 Sep',
    dueDateRaw: '2026-09-28',
    isOverdue: false,
    createdAt: '14 days ago',
    updatedAt: '28 Sep 2026',
    completedAt: '28 Sep 2026',
  },
  {
    id: 'rewrite-silas-meta-description',
    title: 'Rewrite Silas Meta Description for Search CTR',
    description:
      'Highlight 10-year warranty, stain-resistant fabric, and local Bangalore showroom delivery to lift SERP CTR.',
    priority: 'Medium',
    status: 'Completed',
    assignee: 'Akhil',
    assigneeType: 'User',
    type: 'Product SEO',
    entityType: 'Product',
    entityLabel: 'Silas L Shape Sofa',
    entityUrl: '/products/silas-l-shape-sofa',
    source: 'Product SEO',
    dueDate: '27 Sep',
    dueDateRaw: '2026-09-27',
    isOverdue: false,
    createdAt: '15 days ago',
    updatedAt: '27 Sep 2026',
    completedAt: '27 Sep 2026',
  },
  {
    id: 'benchmark-competitor-urban-ladder',
    title: 'Benchmark Competitor Urban Ladder Top Keywords',
    description:
      'Analyze 45 shared keyword intersections and identify content gap clusters for Wexley living room catalogue.',
    priority: 'Low',
    status: 'Completed',
    assignee: 'SEO Team',
    assigneeType: 'Team',
    type: 'Competitor',
    entityType: 'Competitor',
    entityLabel: 'Urban Ladder Competitor',
    entityUrl: '/competitors/urban-ladder',
    source: 'Competitor Intelligence',
    dueDate: '26 Sep',
    dueDateRaw: '2026-09-26',
    isOverdue: false,
    createdAt: '16 days ago',
    updatedAt: '26 Sep 2026',
    completedAt: '26 Sep 2026',
  },
  {
    id: 'generate-monthly-seo-report-sep',
    title: 'Generate Monthly SEO Performance Report (September)',
    description:
      'Compile impressions, clicks, keyword rank distribution, and top opportunity execution summaries for client review.',
    priority: 'Medium',
    status: 'Completed',
    assignee: 'SEO Team',
    assigneeType: 'Team',
    type: 'Reporting',
    entityType: 'Site',
    entityLabel: 'Wexley Domain (wexley.in)',
    entityUrl: 'https://wexley.in',
    source: 'Manual',
    dueDate: '30 Sep',
    dueDateRaw: '2026-09-30',
    isOverdue: false,
    createdAt: '12 days ago',
    updatedAt: '30 Sep 2026',
    completedAt: '30 Sep 2026',
  },
  {
    id: 'verify-google-search-console-sitemap',
    title: 'Verify Google Search Console Sitemap Indexing Status',
    description:
      'Confirm all 148 product URLs and 12 collections submitted in sitemap-products.xml are crawled and indexed.',
    priority: 'Low',
    status: 'Completed',
    assignee: 'Technical SEO Agent',
    assigneeType: 'Agent',
    type: 'Technical',
    entityType: 'Site',
    entityLabel: 'sitemap-products.xml',
    entityUrl: '/sitemap-products.xml',
    source: 'Technical SEO',
    dueDate: '25 Sep',
    dueDateRaw: '2026-09-25',
    isOverdue: false,
    createdAt: '18 days ago',
    updatedAt: '25 Sep 2026',
    completedAt: '25 Sep 2026',
  },
  {
    id: 'add-breadcrumbs-schema-to-collections',
    title: 'Add BreadcrumbList Structured Data to Collections',
    description:
      'Render hierarchical breadcrumb JSON-LD on all collection pages to enhance Google search snippet display.',
    priority: 'Low',
    status: 'Completed',
    assignee: 'Technical SEO Agent',
    assigneeType: 'Agent',
    type: 'Technical',
    entityType: 'Collection',
    entityLabel: 'Collection Templates',
    entityUrl: '/collections',
    source: 'Technical SEO',
    dueDate: '24 Sep',
    dueDateRaw: '2026-09-24',
    isOverdue: false,
    createdAt: '20 days ago',
    updatedAt: '24 Sep 2026',
    completedAt: '24 Sep 2026',
  },
  {
    id: 'optimize-fabric-care-guide-h2s',
    title: 'Optimize Fabric Care Informational Guide Structure',
    description:
      'Refine H2 and H3 headings to capture secondary long-tail questions around stain prevention and velvet cleaning.',
    priority: 'Low',
    status: 'Completed',
    assignee: 'Content Team',
    assigneeType: 'Team',
    type: 'Content',
    entityType: 'Page',
    entityLabel: 'Fabric Maintenance Guide',
    entityUrl: '/blog/fabric-care-guide',
    source: 'Keyword Intelligence',
    dueDate: '22 Sep',
    dueDateRaw: '2026-09-22',
    isOverdue: false,
    createdAt: '22 days ago',
    updatedAt: '22 Sep 2026',
    completedAt: '22 Sep 2026',
  },
  {
    id: 'audit-core-web-vitals-mobile',
    title: 'Audit Core Web Vitals on Mobile Category Pages',
    description:
      'Measure LCP and CLS scores across top 5 mobile collection landing templates using Chrome UX Report data.',
    priority: 'Medium',
    status: 'Completed',
    assignee: 'Technical SEO Agent',
    assigneeType: 'Agent',
    type: 'Technical',
    entityType: 'Site',
    entityLabel: 'Mobile Category Templates',
    entityUrl: '/collections/sofas',
    source: 'Technical SEO',
    dueDate: '20 Sep',
    dueDateRaw: '2026-09-20',
    isOverdue: false,
    createdAt: '25 days ago',
    updatedAt: '20 Sep 2026',
    completedAt: '20 Sep 2026',
  },
];

export const PRIMARY_TASK_DETAIL: TaskDetailData = {
  task: MOCK_TASKS[0],
  recommendation: {
    summary:
      'Optimize the existing Sofa Bed collection instead of creating another landing page. Focus on content depth, internal linking, relevant FAQs, and keyword/entity alignment.',
    focusPoints: [
      'Expand collection editorial content depth with dimension guidelines and fabric specifications',
      'Integrate 6 internal links from high-authority living room and sectional sofa guides',
      'Add customer FAQ section with FAQPage JSON-LD structured schema',
      'Refine H1 and Meta title tags to include localized Bangalore commercial modifiers',
      'Ensure 100% image ALT attribute coverage across all featured sofa bed variants',
    ],
  },
  evidence: [
    {
      category: 'Keyword Evidence',
      items: [
        { label: 'Primary Head Term', value: 'sofa bed bangalore' },
        { label: 'Current SERP Position', value: '#15 (Page 2)' },
        { label: 'Previous Best Position', value: '#11' },
        { label: 'Combined Cluster Demand', value: '24.6K monthly searches' },
      ],
    },
    {
      category: 'Page Evidence',
      items: [
        { label: 'Target Collection URL', value: '/collections/sofa-bed' },
        { label: 'Current Word Count', value: '84 words (thin content)' },
        { label: 'Incoming Internal Links', value: '2 links' },
        { label: 'Structured Schema', value: 'ItemList only (missing FAQPage)' },
      ],
    },
    {
      category: 'Competitor Benchmark',
      items: [
        { label: 'Estre SERP Rank', value: '#4 on Page 1' },
        { label: 'Estre Content Profile', value: '450 words + 6 customer FAQs' },
        { label: 'Competitor Overlap', value: 'Estre captures 3 related cluster terms' },
      ],
    },
  ],
  notes: [
    {
      id: 'note-1',
      author: 'Akhil (Agency Admin)',
      avatarText: 'AK',
      content:
        'Review collection copy with the Wexley merchandising team before updating the H1 and Meta title.',
      timestamp: 'Today, 11:45 AM',
    },
    {
      id: 'note-2',
      author: 'Priya (SEO Specialist)',
      avatarText: 'PR',
      content:
        'Coordinate with content team for the 4 customer purchase FAQs. Schema template is ready in Google Tag Manager.',
      timestamp: 'Today, 12:10 PM',
    },
  ],
  activity: [
    {
      id: 'act-1',
      timestamp: 'Today, 11:30 AM',
      description: 'Task created from opportunity "Optimize Sofa Bed Collection"',
      actor: 'SEO-10 Keyword Intelligence',
    },
    {
      id: 'act-2',
      timestamp: 'Today, 11:42 AM',
      description: 'Assigned to SEO Team',
      actor: 'Akhil',
    },
    {
      id: 'act-3',
      timestamp: 'Today, 12:05 PM',
      description: 'Priority confirmed as High; due date set to 8 Oct',
      actor: 'Akhil',
    },
  ],
};

export function getTaskDetailById(id: string): TaskDetailData | null {
  if (id === 'optimize-sofa-bed-collection' || id === PRIMARY_TASK_DETAIL.task.id) {
    return PRIMARY_TASK_DETAIL;
  }

  const found = MOCK_TASKS.find((t) => t.id === id);
  if (!found) {
    return null;
  }

  return {
    task: found,
    recommendation: {
      summary: `Execute planned optimizations for ${found.entityLabel} based on signals from ${found.source}.`,
      focusPoints: [
        `Address core deficiencies identified by ${found.source}`,
        `Coordinate with ${found.assignee} to complete deliverables prior to ${found.dueDate}`,
        'Verify schema, canonical, and link integrity upon completion',
      ],
    },
    evidence: [
      {
        category: 'Execution Signals',
        items: [
          { label: 'Target Entity', value: found.entityLabel },
          { label: 'Entity Type', value: found.entityType },
          { label: 'Source Signal', value: found.source },
          { label: 'Target URL', value: found.entityUrl || '—' },
        ],
      },
    ],
    notes: [
      {
        id: 'note-auto',
        author: 'Akhil',
        avatarText: 'AK',
        content: `Assigned to ${found.assignee} with target completion by ${found.dueDate}.`,
        timestamp: found.createdAt,
      },
    ],
    activity: [
      {
        id: 'act-auto-1',
        timestamp: found.createdAt,
        description: `Task created from ${found.source}`,
        actor: 'System',
      },
      {
        id: 'act-auto-2',
        timestamp: found.updatedAt,
        description: `Status updated to ${found.status}`,
        actor: found.assignee,
      },
    ],
  };
}
