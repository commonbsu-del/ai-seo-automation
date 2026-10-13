// ─────────────────────────────────────────────────────────────
// Mock Reports Data  — UI Phase 11
// ─────────────────────────────────────────────────────────────

export type ReportType = 'Monthly' | 'Weekly' | 'Custom';
export type ReportStatus = 'Ready' | 'Generating' | 'Failed' | 'Archived' | 'Partial';

export interface ReportRecord {
  id: string;
  clientId: string;
  title: string;
  type: ReportType;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  status: ReportStatus;
  sectionCount: number;
  generatedBy: string;
  sections: string[];
  pdfUrl: string | null;
}

// ── Report List ──────────────────────────────────────────────

export const MOCK_REPORTS: ReportRecord[] = [
  {
    id: 'september-2026',
    clientId: 'wexley',
    title: 'September 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-09-01',
    periodEnd: '2026-09-30',
    generatedAt: '2026-10-01T09:00:00Z',
    status: 'Ready',
    sectionCount: 9,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Competitors',
      'Opportunities',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'august-2026',
    clientId: 'wexley',
    title: 'August 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-08-01',
    periodEnd: '2026-08-31',
    generatedAt: '2026-09-01T08:30:00Z',
    status: 'Ready',
    sectionCount: 9,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Competitors',
      'Opportunities',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'july-2026',
    clientId: 'wexley',
    title: 'July 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-07-01',
    periodEnd: '2026-07-31',
    generatedAt: '2026-08-01T09:15:00Z',
    status: 'Ready',
    sectionCount: 8,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Competitors',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'june-2026',
    clientId: 'wexley',
    title: 'June 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-06-01',
    periodEnd: '2026-06-30',
    generatedAt: '2026-07-01T10:00:00Z',
    status: 'Ready',
    sectionCount: 7,
    generatedBy: 'Priya M.',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'may-2026',
    clientId: 'wexley',
    title: 'May 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-05-01',
    periodEnd: '2026-05-31',
    generatedAt: '2026-06-01T09:00:00Z',
    status: 'Archived',
    sectionCount: 8,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Competitors',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-40-2026',
    clientId: 'wexley',
    title: 'Week 40 SEO Report',
    type: 'Weekly',
    periodStart: '2026-09-28',
    periodEnd: '2026-10-04',
    generatedAt: '2026-10-05T07:00:00Z',
    status: 'Generating',
    sectionCount: 6,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-39-2026',
    clientId: 'wexley',
    title: 'Week 39 SEO Report',
    type: 'Weekly',
    periodStart: '2026-09-21',
    periodEnd: '2026-09-27',
    generatedAt: '2026-09-28T07:00:00Z',
    status: 'Ready',
    sectionCount: 6,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-38-2026',
    clientId: 'wexley',
    title: 'Week 38 SEO Report',
    type: 'Weekly',
    periodStart: '2026-09-14',
    periodEnd: '2026-09-20',
    generatedAt: '2026-09-21T07:00:00Z',
    status: 'Ready',
    sectionCount: 6,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-37-2026',
    clientId: 'wexley',
    title: 'Week 37 SEO Report',
    type: 'Weekly',
    periodStart: '2026-09-07',
    periodEnd: '2026-09-13',
    generatedAt: '2026-09-14T07:00:00Z',
    status: 'Ready',
    sectionCount: 5,
    generatedBy: 'Priya M.',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-36-2026',
    clientId: 'wexley',
    title: 'Week 36 SEO Report',
    type: 'Weekly',
    periodStart: '2026-08-31',
    periodEnd: '2026-09-06',
    generatedAt: '2026-09-07T07:00:00Z',
    status: 'Archived',
    sectionCount: 5,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-35-2026',
    clientId: 'wexley',
    title: 'Week 35 SEO Report',
    type: 'Weekly',
    periodStart: '2026-08-24',
    periodEnd: '2026-08-30',
    generatedAt: '2026-08-31T07:00:00Z',
    status: 'Ready',
    sectionCount: 5,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'week-34-2026',
    clientId: 'wexley',
    title: 'Week 34 SEO Report',
    type: 'Weekly',
    periodStart: '2026-08-17',
    periodEnd: '2026-08-23',
    generatedAt: '2026-08-24T07:00:00Z',
    status: 'Ready',
    sectionCount: 5,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'competitor-q3-2026',
    clientId: 'wexley',
    title: 'Competitor Review — Q3',
    type: 'Custom',
    periodStart: '2026-07-01',
    periodEnd: '2026-09-30',
    generatedAt: '2026-10-02T11:00:00Z',
    status: 'Ready',
    sectionCount: 4,
    generatedBy: 'Priya M.',
    sections: [
      'Executive Summary',
      'Competitors',
      'Opportunities',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'product-seo-audit',
    clientId: 'wexley',
    title: 'Product SEO Audit Summary',
    type: 'Custom',
    periodStart: '2026-08-01',
    periodEnd: '2026-09-30',
    generatedAt: '2026-10-03T14:30:00Z',
    status: 'Ready',
    sectionCount: 3,
    generatedBy: 'Vikram S.',
    sections: ['Executive Summary', 'Products', 'Recommended Actions'],
    pdfUrl: null,
  },
  {
    id: 'april-2026',
    clientId: 'wexley',
    title: 'April 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-04-01',
    periodEnd: '2026-04-30',
    generatedAt: '2026-05-01T09:00:00Z',
    status: 'Archived',
    sectionCount: 8,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Competitors',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'march-2026',
    clientId: 'wexley',
    title: 'March 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-03-01',
    periodEnd: '2026-03-31',
    generatedAt: '2026-04-01T09:00:00Z',
    status: 'Archived',
    sectionCount: 7,
    generatedBy: 'Auto — BrandSure',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Products',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'february-2026',
    clientId: 'wexley',
    title: 'February 2026 SEO Report',
    type: 'Monthly',
    periodStart: '2026-02-01',
    periodEnd: '2026-02-28',
    generatedAt: '2026-03-01T09:00:00Z',
    status: 'Archived',
    sectionCount: 6,
    generatedBy: 'Priya M.',
    sections: [
      'Executive Summary',
      'Organic Performance',
      'Rankings',
      'Keywords',
      'Work Completed',
      'Recommended Actions',
    ],
    pdfUrl: null,
  },
  {
    id: 'october-weekly-fail',
    clientId: 'wexley',
    title: 'Week 41 SEO Report',
    type: 'Weekly',
    periodStart: '2026-10-05',
    periodEnd: '2026-10-11',
    generatedAt: '2026-10-05T06:00:00Z',
    status: 'Failed',
    sectionCount: 0,
    generatedBy: 'Auto — BrandSure',
    sections: [],
    pdfUrl: null,
  },
];

// ── Helpers ──────────────────────────────────────────────────

export function getReportsForClient(clientId: string): ReportRecord[] {
  return MOCK_REPORTS.filter((r) => r.clientId === clientId);
}

export function getReportById(id: string): ReportRecord | undefined {
  return MOCK_REPORTS.find((r) => r.id === id);
}

export function formatReportPeriod(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${s.getDate()} ${monthNames[s.getMonth()]} – ${e.getDate()} ${monthNames[e.getMonth()]} ${e.getFullYear()}`;
}

export function formatReportDate(dateStr: string): string {
  const d = new Date(dateStr);
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}

// ── Report Detail Data ───────────────────────────────────────

export interface ReportPerformancePoint {
  date: string;
  clicks: number;
  impressions: number;
  users: number;
  position: number;
  conversions: number;
}

export interface ReportRankingItem {
  keyword: string;
  previous: number;
  current: number;
  change: number;
}

export interface ReportKeywordItem {
  keyword: string;
  volume: string;
  difficulty: number;
  position: string;
  opportunity: 'High' | 'Medium' | 'Low';
}

export interface ReportProductItem {
  name: string;
  health: number;
  issues: number;
  mainIssue: string;
}

export interface ReportCompetitorItem {
  name: string;
  keywordGaps: number;
  rankingChanges: number;
  signal: string;
}

export interface ReportOpportunityItem {
  priority: 'High' | 'Medium' | 'Low';
  title: string;
  potential: string;
  source: string;
}

export interface ReportTaskItem {
  task: string;
  type: string;
  completedDate: string;
}

export interface ReportRecommendation {
  priority: 'High' | 'Medium' | 'Low';
  title: string;
  reason: string;
  detail: string;
}

export interface ReportDetailData {
  executiveSummary: string;
  kpis: {
    organicClicks: { value: string; change: string };
    impressions: { value: string; change: string };
    avgPosition: { value: string; change: string };
    conversions: { value: string; change: string };
  };
  performance: ReportPerformancePoint[];
  performanceSummary: string;
  rankings: {
    tracked: number;
    top3: number;
    top10: number;
    improved: number;
    declined: number;
    newRankings: number;
    droppedOut: number;
  };
  rankingGains: ReportRankingItem[];
  rankingLosses: ReportRankingItem[];
  keywords: {
    opportunities: number;
    highPriority: number;
    newOpportunities: number;
  };
  keywordItems: ReportKeywordItem[];
  products: {
    total: number;
    healthy: number;
    needsAttention: number;
    critical: number;
  };
  productItems: ReportProductItem[];
  competitors: {
    monitored: number;
    keywordGaps: number;
    importantChanges: number;
  };
  competitorItems: ReportCompetitorItem[];
  opportunities: ReportOpportunityItem[];
  tasks: {
    completed: number;
  };
  taskItems: ReportTaskItem[];
  approvals: {
    approved: number;
    rejected: number;
    pending: number;
  };
  recommendations: ReportRecommendation[];
}

// ── September 2026 Detail Data ───────────────────────────────

export const SEPTEMBER_REPORT_DETAIL: ReportDetailData = {
  executiveSummary:
    'September showed positive organic momentum for Wexley. Organic clicks increased by 12.4%, while eight tracked keywords improved their rankings. Product SEO health improved across priority products, although several image ALT and internal linking issues remain. Competitor monitoring also identified several relevant keyword gaps worth pursuing.',

  kpis: {
    organicClicks: { value: '1,842', change: '+12.4%' },
    impressions: { value: '94.3K', change: '+8.1%' },
    avgPosition: { value: '12.4', change: 'Improved 1.7' },
    conversions: { value: '86', change: '+14.6%' },
  },

  performance: [
    { date: '1 Sep', clicks: 48, impressions: 2800, users: 42, position: 13.8, conversions: 2 },
    { date: '3 Sep', clicks: 52, impressions: 2950, users: 46, position: 13.5, conversions: 2 },
    { date: '5 Sep', clicks: 55, impressions: 3100, users: 48, position: 13.2, conversions: 3 },
    { date: '7 Sep', clicks: 58, impressions: 3050, users: 50, position: 13.0, conversions: 3 },
    { date: '9 Sep', clicks: 54, impressions: 2900, users: 47, position: 13.1, conversions: 2 },
    { date: '11 Sep', clicks: 60, impressions: 3200, users: 52, position: 12.8, conversions: 3 },
    { date: '13 Sep', clicks: 63, impressions: 3350, users: 55, position: 12.6, conversions: 3 },
    { date: '15 Sep', clicks: 58, impressions: 3100, users: 50, position: 12.7, conversions: 2 },
    { date: '17 Sep', clicks: 65, impressions: 3400, users: 57, position: 12.4, conversions: 3 },
    { date: '19 Sep', clicks: 68, impressions: 3500, users: 59, position: 12.2, conversions: 4 },
    { date: '21 Sep', clicks: 72, impressions: 3600, users: 62, position: 12.0, conversions: 4 },
    { date: '23 Sep', clicks: 70, impressions: 3550, users: 60, position: 12.1, conversions: 3 },
    { date: '25 Sep', clicks: 75, impressions: 3700, users: 65, position: 11.9, conversions: 4 },
    { date: '27 Sep', clicks: 78, impressions: 3800, users: 68, position: 11.8, conversions: 5 },
    { date: '29 Sep', clicks: 80, impressions: 3900, users: 70, position: 11.7, conversions: 5 },
  ],

  performanceSummary:
    'Organic clicks increased consistently through the second half of September, ending the month with daily click counts 67% higher than the start of the period. Average position improved from 13.8 to 11.7.',

  rankings: {
    tracked: 124,
    top3: 14,
    top10: 42,
    improved: 8,
    declined: 3,
    newRankings: 5,
    droppedOut: 1,
  },

  rankingGains: [
    { keyword: 'sofa bed with storage', previous: 18, current: 9, change: 9 },
    { keyword: 'l shape sofa price', previous: 24, current: 15, change: 9 },
    { keyword: 'luxury sofa online', previous: 15, current: 8, change: 7 },
    { keyword: 'recliner sofa bangalore', previous: 22, current: 16, change: 6 },
    { keyword: 'modular sofa set', previous: 12, current: 7, change: 5 },
  ],

  rankingLosses: [
    { keyword: 'sectional sofa india', previous: 8, current: 12, change: -4 },
    { keyword: 'leather sofa care', previous: 5, current: 8, change: -3 },
    { keyword: 'sofa cleaning service', previous: 14, current: 16, change: -2 },
  ],

  keywords: {
    opportunities: 36,
    highPriority: 14,
    newOpportunities: 8,
  },

  keywordItems: [
    { keyword: 'sofa bed under 5000', volume: '8.1K', difficulty: 34, position: 'Not Ranking', opportunity: 'High' },
    { keyword: 'corner sofa set', volume: '6.2K', difficulty: 41, position: 'Page 3', opportunity: 'High' },
    { keyword: '3 seater sofa cover', volume: '5.8K', difficulty: 28, position: 'Not Ranking', opportunity: 'High' },
    { keyword: 'wooden sofa design', volume: '4.9K', difficulty: 52, position: 'Page 2', opportunity: 'Medium' },
    { keyword: 'sofa foam replacement', volume: '3.4K', difficulty: 22, position: 'Not Ranking', opportunity: 'Medium' },
  ],

  products: {
    total: 46,
    healthy: 28,
    needsAttention: 15,
    critical: 3,
  },

  productItems: [
    { name: 'Linea Luxury Sofa', health: 76, issues: 3, mainIssue: '7 images missing ALT' },
    { name: 'Silas L-Shape Sofa', health: 68, issues: 4, mainIssue: 'Thin product description (89 words)' },
    { name: 'Marco Recliner Set', health: 58, issues: 5, mainIssue: 'Missing canonical URL' },
    { name: 'Verona Sectional', health: 82, issues: 2, mainIssue: 'Duplicate title tag' },
    { name: 'Oslo Sofa Bed', health: 71, issues: 3, mainIssue: '3 broken internal links' },
  ],

  competitors: {
    monitored: 9,
    keywordGaps: 14,
    importantChanges: 2,
  },

  competitorItems: [
    { name: 'Estre', keywordGaps: 8, rankingChanges: 3, signal: 'Sitemap modification detected' },
    { name: 'Urban Ladder', keywordGaps: 4, rankingChanges: 2, signal: 'No significant changes' },
    { name: 'Pepperfry', keywordGaps: 2, rankingChanges: 1, signal: 'Confirmed new category page' },
  ],

  opportunities: [
    {
      priority: 'High',
      title: 'Optimize Sofa Bed Collection',
      potential: '24.6K monthly search demand',
      source: 'Keyword Intelligence',
    },
    {
      priority: 'High',
      title: 'Improve Linea Product SEO',
      potential: 'Fix 7 ALT text issues',
      source: 'Product SEO',
    },
    {
      priority: 'High',
      title: 'Target "corner sofa set"',
      potential: '6.2K monthly volume',
      source: 'Keyword Intelligence',
    },
    {
      priority: 'Medium',
      title: 'Review Estre Keyword Gaps',
      potential: '8 keyword gaps identified',
      source: 'Competitor Intelligence',
    },
    {
      priority: 'Medium',
      title: 'Fix Internal Linking Issues',
      potential: '12 broken internal links',
      source: 'Technical SEO',
    },
  ],

  tasks: {
    completed: 12,
  },

  taskItems: [
    { task: 'Fix Linea ALT Text', type: 'Product SEO', completedDate: '28 Sep' },
    { task: 'Improve Sofa Bed Internal Links', type: 'Internal Linking', completedDate: '27 Sep' },
    { task: 'Update Recliner Meta Descriptions', type: 'On-Page SEO', completedDate: '26 Sep' },
    { task: 'Add Schema to Sofa Collection', type: 'Technical SEO', completedDate: '25 Sep' },
    { task: 'Create Sofa Buying Guide', type: 'Content', completedDate: '24 Sep' },
    { task: 'Fix Broken Backlinks', type: 'Link Building', completedDate: '22 Sep' },
    { task: 'Optimize Category Page Speed', type: 'Technical SEO', completedDate: '20 Sep' },
    { task: 'Update Oslo Product Description', type: 'Content', completedDate: '18 Sep' },
    { task: 'Submit Sitemap Update', type: 'Technical SEO', completedDate: '15 Sep' },
    { task: 'Review Competitor Pricing Pages', type: 'Competitor Analysis', completedDate: '12 Sep' },
    { task: 'Add Canonical Tags', type: 'Technical SEO', completedDate: '10 Sep' },
    { task: 'Compress Product Images', type: 'Performance', completedDate: '8 Sep' },
  ],

  approvals: {
    approved: 8,
    rejected: 2,
    pending: 3,
  },

  recommendations: [
    {
      priority: 'High',
      title: 'Optimize Sofa Bed Collection',
      reason: 'Strong transactional keyword demand and existing page-two rankings.',
      detail: '24.6K combined monthly search volume across sofa bed variants.',
    },
    {
      priority: 'High',
      title: 'Fix Product ALT Coverage',
      reason: 'Seven priority products have images without ALT attributes affecting accessibility and image search visibility.',
      detail: 'Affected Products: 7',
    },
    {
      priority: 'High',
      title: 'Strengthen Internal Linking',
      reason: '12 broken internal links detected across product and collection pages.',
      detail: 'Focus on L-Shape and Recliner category cross-links.',
    },
    {
      priority: 'Medium',
      title: 'Review Estre Keyword Gaps',
      reason: 'Estre ranks for 8 keywords Wexley does not currently target.',
      detail: 'Keyword Gaps: 8',
    },
    {
      priority: 'Medium',
      title: 'Expand Product Descriptions',
      reason: 'Three products have descriptions under 100 words which may impact content quality signals.',
      detail: 'Silas L-Shape (89 words), Oslo Bed (92 words), Marco Set (78 words).',
    },
  ],
};

// ── Ranking distribution mock ────────────────────────────────

export const RANKING_DISTRIBUTION = [
  { range: '#1–3', count: 14 },
  { range: '#4–10', count: 28 },
  { range: '#11–20', count: 34 },
  { range: '#21–50', count: 32 },
  { range: '#51–100', count: 16 },
];

// ── Available report sections ────────────────────────────────

export const REPORT_SECTIONS = [
  'Executive Summary',
  'Organic Performance',
  'Rankings',
  'Keywords',
  'Products',
  'Competitors',
  'Opportunities',
  'Tasks / Work Completed',
  'Recommended Actions',
  'Approvals Summary',
] as const;

export type ReportSectionKey = (typeof REPORT_SECTIONS)[number];
