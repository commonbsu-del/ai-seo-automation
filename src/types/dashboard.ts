/**
 * Strongly typed Dashboard Data Contract for Phase 16.
 * All properties are derived from authoritative stored Supabase records.
 */

export interface DashboardReportingPeriod {
  current: string;
  previous: string | null;
  label: string;
}

export interface DashboardOverview {
  organic_clicks: number;
  organic_impressions: number;
  organic_ctr: number | null;
  average_position: number | null;
  organic_sessions: number;
  landing_page_users: number;
  conversions_or_key_events: number;
  products_count: number;
}

export interface DashboardGscMetrics {
  current_clicks: number;
  previous_clicks: number | null;
  click_change_percent: number | null;
  current_impressions: number;
  previous_impressions: number | null;
  impression_change_percent: number | null;
  current_ctr: number | null;
  previous_ctr: number | null;
  current_position: number | null;
  previous_position: number | null;
  period_start: string | null;
  period_end: string | null;
  reporting_period_label: string;
  reporting_period_current: string;
  reporting_period_previous: string | null;
}

export interface DashboardGa4Metrics {
  organic_sessions: number;
  landing_page_users: number;
  site_wide_unique_users: number | null;
  conversions: number;
  engagement_rate: number | null;
  measurement_period_start: string | null;
  measurement_period_end: string | null;
  distinct_dates_count: number;
  distinct_pages_count: number;
  aggregation_note: string;
}

export interface RankingTierDistribution {
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface DashboardRankingSummary {
  tracked_keywords: number;
  ranked_keywords: number;
  top_3: number;
  top_10: number;
  top_20: number;
  pos_21_50: number;
  pos_51_100: number;
  not_ranked: number;
  improved: number;
  declined: number;
  distribution: RankingTierDistribution[];
  average_position: number | null;
  reconciliation_verified: boolean;
  snapshot_scope: "latest_snapshot_per_tracked_keyword";
}

export interface UrgentProductItem {
  id: string;
  name: string;
  healthScore: number;
  issuesCount: number;
  severity: "High" | "Medium" | "Low";
  primaryIssue: string;
}

export interface DashboardProductSummary {
  has_shopify_connected: boolean;
  total: number;
  healthy: number; // Metadata complete count
  needs_attention: number; // Metadata incomplete count
  critical: number;
  metadata_complete: number;
  metadata_incomplete: number;
  classification: "metadata_completeness";
  urgent_products: UrgentProductItem[];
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

export interface DashboardCompetitorSummary {
  total_competitors: number;
  recent_findings: number;
  keyword_gaps: number;
  competitors: CompetitorSummaryItem[];
}

export interface OpportunityItem {
  id: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  details: string;
  potential: string;
  source: string;
  type: string;
  actionHref: string;
}

export interface DashboardOpportunitySummary {
  total_open: number;
  high_priority: number;
  new_count: number;
  reviewed_count: number;
  accepted_count: number;
  items: OpportunityItem[];
}

export interface TaskItem {
  id: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  status: "Pending" | "In Progress" | "Completed" | "Overdue";
  dueDate: string;
}

export interface DashboardTaskSummary {
  open: number;
  in_progress: number;
  completed: number;
  overdue: number;
  items: TaskItem[];
}

export interface DashboardFreshness {
  gsc: string | null;
  ga4: string | null;
  shopify: string | null;
  rankings: string | null;
  competitors: string | null;
  last_updated_at: string | null;
}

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

export interface DashboardResponse {
  clientId: string;
  clientName: string;
  lastUpdated: string;
  reportingPeriod: DashboardReportingPeriod;
  dataSources: {
    gsc: boolean;
    ga4: boolean;
    shopify: boolean;
    lastSync: string;
  };
  overview: DashboardOverview;
  gsc: DashboardGscMetrics;
  ga4: DashboardGa4Metrics;
  rankings: DashboardRankingSummary;
  products: DashboardProductSummary;
  competitors: DashboardCompetitorSummary;
  opportunities: DashboardOpportunitySummary;
  tasks: DashboardTaskSummary;
  freshness: DashboardFreshness;
  // Compatible view model for existing approved Dashboard UI components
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
  rankingHealth: {
    trackedKeywords: number;
    top3: number;
    top10: number;
    top20: number;
    improved: number;
    declined: number;
    newRankings: number;
    droppedOut: number;
    distribution: RankingTierDistribution[];
  };
  alerts: DashboardAlert[];
  productSeo: {
    hasShopifyConnected: boolean;
    totalProducts: number;
    healthy: number;
    needsAttention: number;
    critical: number;
    urgentProducts: UrgentProductItem[];
  };
  taskData: {
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
    tasks: TaskItem[];
  };
}
