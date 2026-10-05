export interface DashboardKPI {
  title: string;
  value: string;
  rawValue: number;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  comparisonText: string;
  tooltipText: string;
  isPosition?: boolean;
}

export interface DailyPerformancePoint {
  date: string;
  clicks: number;
  impressions: number;
  users: number;
  position: number;
}

export interface RankingHealthData {
  trackedKeywords: number;
  top3: number;
  top10: number;
  top20: number;
  improved: number;
  declined: number;
  newRankings: number;
  droppedOut: number;
  distribution: {
    label: string;
    count: number;
    percentage: number;
    color: string;
  }[];
}

export interface DashboardAlert {
  id: string;
  severity: "critical" | "warning" | "success" | "info";
  title: string;
  description: string;
  entity: string;
  timestamp: string;
  actionText: string;
  actionHref: string;
}

export interface DashboardOpportunity {
  id: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  details: string;
  potential: string;
  source: string;
  type: string;
  actionHref: string;
}

export interface ProductSeoSummary {
  hasShopifyConnected: boolean;
  totalProducts: number;
  healthy: number;
  needsAttention: number;
  critical: number;
  urgentProducts: {
    id: string;
    name: string;
    healthScore: number;
    issuesCount: number;
    severity: "High" | "Medium" | "Low";
    primaryIssue: string;
  }[];
}

export interface CompetitorSummaryItem {
  id: string;
  name: string;
  rankingKeywords: number;
  top10: number;
  keywordGaps: number;
  recentSignal: string;
  signalType: "Sitemap Modification" | "Ranking Change" | "Keyword Gap" | "Stable";
}

export interface CompetitorSummaryData {
  monitoredCount: number;
  importantChangesCount: number;
  keywordGapsCount: number;
  competitors: CompetitorSummaryItem[];
}

export interface DashboardTaskItem {
  id: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  status: "Pending" | "In Progress" | "Completed" | "Overdue";
  dueDate: string;
}

export interface DashboardTasksData {
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
  tasks: DashboardTaskItem[];
}

export interface ClientDashboardData {
  clientId: string;
  clientName: string;
  lastUpdated: string;
  dataSources: {
    gsc: boolean;
    ga4: boolean;
    shopify: boolean;
    lastSync: string;
  };
  kpis: {
    clicks: DashboardKPI;
    impressions: DashboardKPI;
    users: DashboardKPI;
    averagePosition: DashboardKPI;
    conversions: DashboardKPI;
  };
  performanceHistory: {
    "7 Days": DailyPerformancePoint[];
    "30 Days": DailyPerformancePoint[];
    "3 Months": DailyPerformancePoint[];
  };
  rankingHealth: RankingHealthData;
  alerts: DashboardAlert[];
  opportunities: DashboardOpportunity[];
  productSeo: ProductSeoSummary;
  competitors: CompetitorSummaryData;
  tasks: DashboardTasksData;
}

// 30 Days of realistic daily data for Wexley
const WEXLEY_30_DAYS: DailyPerformancePoint[] = [
  { date: "May 05", clicks: 52, impressions: 2750, users: 95, position: 14.1 },
  { date: "May 06", clicks: 58, impressions: 2890, users: 102, position: 13.9 },
  { date: "May 07", clicks: 54, impressions: 2810, users: 98, position: 13.8 },
  { date: "May 08", clicks: 61, impressions: 3010, users: 108, position: 13.6 },
  { date: "May 09", clicks: 67, impressions: 3140, users: 114, position: 13.4 },
  { date: "May 10", clicks: 59, impressions: 2950, users: 105, position: 13.5 },
  { date: "May 11", clicks: 63, impressions: 3050, users: 110, position: 13.2 },
  { date: "May 12", clicks: 71, impressions: 3220, users: 121, position: 13.1 },
  { date: "May 13", clicks: 68, impressions: 3180, users: 118, position: 13.0 },
  { date: "May 14", clicks: 62, impressions: 3100, users: 112, position: 13.2 },
  { date: "May 15", clicks: 69, impressions: 3290, users: 125, position: 12.9 },
  { date: "May 16", clicks: 75, impressions: 3410, users: 132, position: 12.7 },
  { date: "May 17", clicks: 72, impressions: 3380, users: 128, position: 12.8 },
  { date: "May 18", clicks: 66, impressions: 3200, users: 119, position: 12.9 },
  { date: "May 19", clicks: 74, impressions: 3440, users: 130, position: 12.6 },
  { date: "May 20", clicks: 80, impressions: 3580, users: 139, position: 12.5 },
  { date: "May 21", clicks: 78, impressions: 3510, users: 136, position: 12.4 },
  { date: "May 22", clicks: 73, impressions: 3420, users: 129, position: 12.6 },
  { date: "May 23", clicks: 79, impressions: 3620, users: 138, position: 12.3 },
  { date: "May 24", clicks: 84, impressions: 3750, users: 145, position: 12.2 },
  { date: "May 25", clicks: 82, impressions: 3710, users: 142, position: 12.1 },
  { date: "May 26", clicks: 77, impressions: 3600, users: 135, position: 12.3 },
  { date: "May 27", clicks: 85, impressions: 3820, users: 148, position: 12.0 },
  { date: "May 28", clicks: 89, impressions: 3950, users: 154, position: 11.9 },
  { date: "May 29", clicks: 86, impressions: 3890, users: 150, position: 12.1 },
  { date: "May 30", clicks: 81, impressions: 3780, users: 141, position: 12.2 },
  { date: "May 31", clicks: 88, impressions: 4010, users: 152, position: 11.8 },
  { date: "Jun 01", clicks: 92, impressions: 4120, users: 158, position: 11.7 },
  { date: "Jun 02", clicks: 95, impressions: 4230, users: 162, position: 11.6 },
  { date: "Jun 03", clicks: 98, impressions: 4350, users: 168, position: 11.5 },
];

export const MOCK_WEXLEY_DASHBOARD: ClientDashboardData = {
  clientId: "wexley",
  clientName: "Wexley",
  lastUpdated: "Today, 5:30 PM",
  dataSources: {
    gsc: true,
    ga4: true,
    shopify: true,
    lastSync: "20 minutes ago",
  },
  kpis: {
    clicks: {
      title: "Organic Clicks",
      value: "1,842",
      rawValue: 1842,
      change: "+12.4%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Total clicks originating from organic Google Search results (GSC).",
    },
    impressions: {
      title: "Impressions",
      value: "94,300",
      rawValue: 94300,
      change: "+8.1%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Number of times Wexley URLs were viewed in Google Search SERPs.",
    },
    users: {
      title: "Organic Users",
      value: "3,120",
      rawValue: 3120,
      change: "+9.3%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Unique organic search visitors recorded via Google Analytics 4.",
    },
    averagePosition: {
      title: "Average Position",
      value: "12.4",
      rawValue: 12.4,
      change: "+1.7 positions",
      changeType: "positive", // Lower position = improvement
      comparisonText: "Improved by 1.7 vs previous period",
      tooltipText: "Average Google Search ranking position across tracked queries. Lower is better (Position #1 is top rank).",
      isPosition: true,
    },
    conversions: {
      title: "Conversions",
      value: "86",
      rawValue: 86,
      change: "+14.6%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Completed e-commerce purchases attributed directly to organic landing pages.",
    },
  },
  performanceHistory: {
    "7 Days": WEXLEY_30_DAYS.slice(-7),
    "30 Days": WEXLEY_30_DAYS,
    "3 Months": [
      { date: "Mar 01", clicks: 38, impressions: 2100, users: 74, position: 15.6 },
      { date: "Mar 15", clicks: 44, impressions: 2350, users: 82, position: 15.1 },
      { date: "Apr 01", clicks: 49, impressions: 2540, users: 90, position: 14.5 },
      { date: "Apr 15", clicks: 55, impressions: 2790, users: 98, position: 14.0 },
      { date: "May 01", clicks: 64, impressions: 3100, users: 112, position: 13.4 },
      { date: "May 15", clicks: 76, impressions: 3450, users: 131, position: 12.6 },
      { date: "Jun 01", clicks: 94, impressions: 4180, users: 160, position: 11.6 },
    ],
  },
  rankingHealth: {
    trackedKeywords: 124,
    top3: 14,
    top10: 42,
    top20: 68,
    improved: 8,
    declined: 3,
    newRankings: 5,
    droppedOut: 1,
    distribution: [
      { label: "Top 3", count: 14, percentage: 11, color: "bg-emerald-500" },
      { label: "4–10", count: 28, percentage: 23, color: "bg-blue-600" },
      { label: "11–20", count: 26, percentage: 21, color: "bg-indigo-500" },
      { label: "21–50", count: 34, percentage: 27, color: "bg-amber-500" },
      { label: "51–100", count: 16, percentage: 13, color: "bg-slate-400" },
      { label: "Not Ranking", count: 6, percentage: 5, color: "bg-slate-200 dark:bg-slate-700" },
    ],
  },
  alerts: [
    {
      id: "alt-1",
      severity: "critical",
      title: "sofa bed bangalore dropped from position 9 → 15",
      description: "Critical SERP decline of 6 positions on high-intent transactional keyword.",
      entity: "Ranking Drop",
      timestamp: "2 hours ago",
      actionText: "View Ranking",
      actionHref: "/rankings",
    },
    {
      id: "alt-2",
      severity: "warning",
      title: "Linea Luxury Sofa has 7 images without ALT text",
      description: "Product catalog crawler flagged missing accessibility and image SEO tags.",
      entity: "Product SEO",
      timestamp: "4 hours ago",
      actionText: "View Product",
      actionHref: "/products",
    },
    {
      id: "alt-3",
      severity: "warning",
      title: "Competitor website change detected for Estre",
      description: "Sitemap header diff indicates 4 new living room collection handles created.",
      entity: "Competitor",
      timestamp: "Today",
      actionText: "View Competitor",
      actionHref: "/competitors",
    },
    {
      id: "alt-4",
      severity: "success",
      title: "luxury sofa bangalore entered the Top 10",
      description: "Position climbed +4 spots into rank #8 following collection internal linking update.",
      entity: "Ranking Gain",
      timestamp: "Today",
      actionText: "View Ranking",
      actionHref: "/rankings",
    },
  ],
  opportunities: [
    {
      id: "opp-1",
      priority: "HIGH",
      title: "Sofa Bed Keyword Cluster",
      details: "High conversion intent with weak competitor domain authority on top 5 spots.",
      potential: "24,600 monthly searches",
      source: "Keyword Intelligence",
      type: "Keyword",
      actionHref: "/opportunities",
    },
    {
      id: "opp-2",
      priority: "HIGH",
      title: "Improve Linea Product SEO",
      details: "Missing image ALT text and weak internal linking between sofa collections.",
      potential: "+18% CTR Uplift",
      source: "Product SEO",
      type: "Product",
      actionHref: "/opportunities",
    },
    {
      id: "opp-3",
      priority: "MEDIUM",
      title: "Keyword Gap vs Estre",
      details: "Luxury sectional sofa Bangalore: Estre ranks #3, Wexley unindexed.",
      potential: "8,400 monthly searches",
      source: "Competitor Intelligence",
      type: "Competitor Gap",
      actionHref: "/opportunities",
    },
  ],
  productSeo: {
    hasShopifyConnected: true,
    totalProducts: 46,
    healthy: 28,
    needsAttention: 15,
    critical: 3,
    urgentProducts: [
      {
        id: "prod-1",
        name: "Linea Luxury Sofa",
        healthScore: 76,
        issuesCount: 3,
        severity: "High",
        primaryIssue: "Missing ALT tags and low word count (under 150 words).",
      },
      {
        id: "prod-2",
        name: "Silas L Shape Sofa",
        healthScore: 68,
        issuesCount: 5,
        severity: "High",
        primaryIssue: "Duplicate meta title and unoptimized collection canonical.",
      },
      {
        id: "prod-3",
        name: "Dalia Sofa",
        healthScore: 84,
        issuesCount: 2,
        severity: "Medium",
        primaryIssue: "Secondary image dimensions exceed recommended mobile payload.",
      },
    ],
  },
  competitors: {
    monitoredCount: 9,
    importantChangesCount: 2,
    keywordGapsCount: 14,
    competitors: [
      {
        id: "comp-1",
        name: "Estre",
        rankingKeywords: 74,
        top10: 40,
        keywordGaps: 8,
        recentSignal: "Sitemap modification activity detected",
        signalType: "Sitemap Modification",
      },
      {
        id: "comp-2",
        name: "Urban Ladder",
        rankingKeywords: 63,
        top10: 31,
        keywordGaps: 4,
        recentSignal: "2 ranking gains",
        signalType: "Ranking Change",
      },
      {
        id: "comp-3",
        name: "Wakefit",
        rankingKeywords: 91,
        top10: 48,
        keywordGaps: 2,
        recentSignal: "No major change",
        signalType: "Stable",
      },
    ],
  },
  tasks: {
    pending: 7,
    inProgress: 3,
    completed: 12,
    overdue: 1,
    tasks: [
      {
        id: "tsk-1",
        priority: "HIGH",
        title: "Optimize Sofa Bed Collection",
        status: "Pending",
        dueDate: "In 2 days",
      },
      {
        id: "tsk-2",
        priority: "HIGH",
        title: "Fix Linea Image ALT Text",
        status: "In Progress",
        dueDate: "Tomorrow",
      },
      {
        id: "tsk-3",
        priority: "MEDIUM",
        title: "Review Estre Keyword Gap",
        status: "Pending",
        dueDate: "In 4 days",
      },
      {
        id: "tsk-4",
        priority: "MEDIUM",
        title: "Update Internal Links for Silas",
        status: "Overdue",
        dueDate: "Yesterday",
      },
    ],
  },
};

// Alternative client data for Ravencraft
export const MOCK_RAVENCRAFT_DASHBOARD: ClientDashboardData = {
  clientId: "ravencraft",
  clientName: "Ravencraft",
  lastUpdated: "Today, 4:15 PM",
  dataSources: {
    gsc: true,
    ga4: true,
    shopify: true,
    lastSync: "45 minutes ago",
  },
  kpis: {
    clicks: {
      title: "Organic Clicks",
      value: "2,410",
      rawValue: 2410,
      change: "+15.8%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Total clicks originating from organic Google Search results (GSC).",
    },
    impressions: {
      title: "Impressions",
      value: "118,500",
      rawValue: 118500,
      change: "+11.2%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Number of times Ravencraft URLs were viewed in Google Search SERPs.",
    },
    users: {
      title: "Organic Users",
      value: "4,250",
      rawValue: 4250,
      change: "+13.1%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Unique organic search visitors recorded via Google Analytics 4.",
    },
    averagePosition: {
      title: "Average Position",
      value: "10.8",
      rawValue: 10.8,
      change: "+2.1 positions",
      changeType: "positive",
      comparisonText: "Improved by 2.1 vs previous period",
      tooltipText: "Average Google Search ranking position across tracked queries.",
      isPosition: true,
    },
    conversions: {
      title: "Conversions",
      value: "112",
      rawValue: 112,
      change: "+18.4%",
      changeType: "positive",
      comparisonText: "vs previous period",
      tooltipText: "Completed e-commerce purchases attributed directly to organic landing pages.",
    },
  },
  performanceHistory: {
    "7 Days": WEXLEY_30_DAYS.slice(-7).map((d) => ({
      ...d,
      clicks: Math.round(d.clicks * 1.3),
      impressions: Math.round(d.impressions * 1.25),
      users: Math.round(d.users * 1.35),
      position: Math.max(8.5, Number((d.position - 1.5).toFixed(1))),
    })),
    "30 Days": WEXLEY_30_DAYS.map((d) => ({
      ...d,
      clicks: Math.round(d.clicks * 1.3),
      impressions: Math.round(d.impressions * 1.25),
      users: Math.round(d.users * 1.35),
      position: Math.max(8.5, Number((d.position - 1.5).toFixed(1))),
    })),
    "3 Months": [
      { date: "Mar 01", clicks: 50, impressions: 2600, users: 95, position: 13.8 },
      { date: "Apr 01", clicks: 68, impressions: 3200, users: 120, position: 12.4 },
      { date: "May 01", clicks: 88, impressions: 3900, users: 155, position: 11.2 },
      { date: "Jun 01", clicks: 115, impressions: 4900, users: 198, position: 10.2 },
    ],
  },
  rankingHealth: {
    trackedKeywords: 156,
    top3: 22,
    top10: 58,
    top20: 89,
    improved: 14,
    declined: 4,
    newRankings: 8,
    droppedOut: 0,
    distribution: [
      { label: "Top 3", count: 22, percentage: 14, color: "bg-emerald-500" },
      { label: "4–10", count: 36, percentage: 23, color: "bg-blue-600" },
      { label: "11–20", count: 31, percentage: 20, color: "bg-indigo-500" },
      { label: "21–50", count: 42, percentage: 27, color: "bg-amber-500" },
      { label: "51–100", count: 18, percentage: 12, color: "bg-slate-400" },
      { label: "Not Ranking", count: 7, percentage: 4, color: "bg-slate-200 dark:bg-slate-700" },
    ],
  },
  alerts: [
    {
      id: "rav-alt-1",
      severity: "success",
      title: "solid teak armchair reached #2 position",
      description: "Moved from #5 to #2 on primary transactional search query.",
      entity: "Ranking Gain",
      timestamp: "1 hour ago",
      actionText: "View Ranking",
      actionHref: "/rankings",
    },
    {
      id: "rav-alt-2",
      severity: "warning",
      title: "High bounce rate on coffee table collection",
      description: "Mobile dwell time decreased by 18% over the past 7 days.",
      entity: "Traffic Anomaly",
      timestamp: "5 hours ago",
      actionText: "View Page",
      actionHref: "/products",
    },
  ],
  opportunities: [
    {
      id: "rav-opp-1",
      priority: "HIGH",
      title: "Recliner Armchair Topic Cluster",
      details: "Under-served category query volume with strong buyer intent in Western India.",
      potential: "19,200 monthly searches",
      source: "Keyword Intelligence",
      type: "Keyword",
      actionHref: "/opportunities",
    },
  ],
  productSeo: {
    hasShopifyConnected: true,
    totalProducts: 62,
    healthy: 44,
    needsAttention: 14,
    critical: 4,
    urgentProducts: [
      {
        id: "rav-p1",
        name: "Nordic Teak Armchair",
        healthScore: 72,
        issuesCount: 4,
        severity: "High",
        primaryIssue: "Missing schema markup for in-stock availability.",
      },
    ],
  },
  competitors: {
    monitoredCount: 8,
    importantChangesCount: 1,
    keywordGapsCount: 9,
    competitors: [
      {
        id: "rav-c1",
        name: "Urban Ladder",
        rankingKeywords: 82,
        top10: 44,
        keywordGaps: 6,
        recentSignal: "Ranking Change",
        signalType: "Ranking Change",
      },
    ],
  },
  tasks: {
    pending: 5,
    inProgress: 4,
    completed: 18,
    overdue: 0,
    tasks: [
      {
        id: "rav-t1",
        priority: "HIGH",
        title: "Add Product Schema to Teak Collection",
        status: "In Progress",
        dueDate: "Today",
      },
    ],
  },
};

/**
 * Helper to fetch client dashboard data by ID with fallback
 */
export function getDashboardData(clientId: string = "wexley"): ClientDashboardData {
  const normalized = clientId.toLowerCase().trim();
  if (normalized === "ravencraft") {
    return MOCK_RAVENCRAFT_DASHBOARD;
  }
  return MOCK_WEXLEY_DASHBOARD;
}

export const WEXLEY_DASHBOARD_DATA = MOCK_WEXLEY_DASHBOARD;
export const RAVENCRAFT_DASHBOARD_DATA = MOCK_RAVENCRAFT_DASHBOARD;

/**
 * Format helper for compact B2B analytics metrics
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 10000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toLocaleString();
}
