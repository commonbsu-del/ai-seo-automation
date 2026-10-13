export type FreshnessType = "live" | "fresh" | "cached" | "historical";

export interface ManagerSource {
  id: string;
  name: string;
  freshness?: string;
  type?: FreshnessType;
}

export interface RecommendedAction {
  id: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  description: string;
  relatedEntity: string;
  impact?: string;
  actionHref?: string;
}

export interface KeywordInsight {
  keyword: string;
  searchVolume: string;
  difficulty: number;
  intent: "Transactional" | "Commercial" | "Informational";
  currentRank: string;
  opportunity: "High" | "Medium" | "Low";
  actionHref: string;
}

export interface RankingInsight {
  keyword: string;
  currentPosition: number;
  previousPosition: number;
  change: number;
  direction: "up" | "down" | "unchanged";
  rankingUrl: string;
  actionHref: string;
}

export interface ProductInsight {
  productName: string;
  seoHealth: number;
  maxHealth: number;
  openIssuesCount: number;
  highlightedIssues: string[];
  currentGscPosition?: string;
  actionHref: string;
}

export interface CompetitorInsight {
  competitorName: string;
  keywordGaps: number;
  rankingChanges: number;
  recentSignal: string;
  signalType: "Sitemap Modification" | "Ranking Movement" | "Keyword Gap" | "Stable";
  actionHref: string;
}

export interface SummaryMetricItem {
  category: "Rankings" | "Products" | "Keywords" | "Competitors" | "Tasks";
  headline: string;
  details: string;
  metricLabel: string;
  metricValue: string;
  actionHref?: string;
}

export interface ProgressStepItem {
  label: string;
  status: "done" | "running" | "pending";
}

export interface PartialStatusItem {
  tool: string;
  status: "available" | "unavailable";
  note?: string;
}

export interface ResponseSection {
  title?: string;
  content: string;
}

import type { NormalizedResultBlock } from "@/lib/n8n/normalize-manager";

export interface ManagerMessageData {
  id: string;
  role: "user" | "manager";
  content: string;
  timestamp: string;
  status?: "completed" | "analyzing" | "long-running" | "partial" | "failed" | "no-data";
  sections?: ResponseSection[];
  inlineMetrics?: { label: string; value: string; trend?: "up" | "down" | "neutral" }[];
  keywordInsights?: KeywordInsight[];
  rankingInsights?: RankingInsight[];
  productInsights?: ProductInsight[];
  competitorInsights?: CompetitorInsight[];
  summaryMetrics?: SummaryMetricItem[];
  progressSteps?: ProgressStepItem[];
  partialStatus?: PartialStatusItem[];
  errorMessage?: string;
  sources?: ManagerSource[];
  freshnessLabel?: string;
  recommendedAction?: RecommendedAction;
  resultBlocks?: NormalizedResultBlock[];
  followUpPrompts?: string[];
  actionLinks?: { label: string; href: string }[];
}

export interface ConversationHistoryItem {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  timestamp: string;
  group: "TODAY" | "YESTERDAY" | "PREVIOUS 7 DAYS";
  messages: ManagerMessageData[];
}

export interface SuggestedPrompt {
  id: string;
  title: string;
  prompt: string;
}

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: "sp-1",
    title: "Find keyword opportunities",
    prompt: "Find high-volume low-difficulty sofa bed opportunities.",
  },
  {
    id: "sp-2",
    title: "Check ranking changes",
    prompt: "Why did sofa bed bangalore drop from 9 to 15?",
  },
  {
    id: "sp-3",
    title: "Audit a product",
    prompt: "Check Linea Product SEO.",
  },
  {
    id: "sp-4",
    title: "Review competitors",
    prompt: "What changed with Estre recently?",
  },
  {
    id: "sp-5",
    title: "Summarize this week",
    prompt: "What should I know about SEO this week?",
  },
];

export const RECENT_CONTEXT_SHORTCUTS = [
  { label: "Ranking changes", count: "3 alerts", href: "/rankings" },
  { label: "Product SEO", count: "3 critical products", href: "/products" },
  { label: "Competitors", count: "2 important changes", href: "/competitors" },
];

export const INITIAL_CONVERSATIONS: ConversationHistoryItem[] = [
  {
    id: "conv-keywords",
    clientId: "wexley",
    clientName: "Wexley",
    title: "Sofa bed opportunities",
    timestamp: "10:42 AM",
    group: "TODAY",
    messages: [
      {
        id: "m-1-u",
        role: "user",
        content: "Find high-volume low-difficulty sofa bed opportunities.",
        timestamp: "10:41 AM",
      },
      {
        id: "m-1-m",
        role: "manager",
        content:
          "I identified 5 high-potential keyword targets for sofa beds combining high transactional search demand with accessible competition difficulty. Focus on expanding faceted collection copy rather than creating splinter pages.",
        timestamp: "10:42 AM",
        status: "completed",
        freshnessLabel: "Fresh · checked 18 minutes ago",
        inlineMetrics: [
          { label: "Total Cluster Volume", value: "40.8K" },
          { label: "Avg Keyword Difficulty", value: "17 / 100" },
          { label: "High-Intent Share", value: "85%" },
        ],
        keywordInsights: [
          {
            keyword: "sofa bed under 5000",
            searchVolume: "12.1K",
            difficulty: 14,
            intent: "Transactional",
            currentRank: "Not ranking",
            opportunity: "High",
            actionHref: "/keywords",
          },
          {
            keyword: "foldable sofa bed online",
            searchVolume: "8.4K",
            difficulty: 18,
            intent: "Commercial",
            currentRank: "Not ranking",
            opportunity: "High",
            actionHref: "/keywords",
          },
          {
            keyword: "wooden sofa bed bangalore",
            searchVolume: "6.2K",
            difficulty: 12,
            intent: "Transactional",
            currentRank: "#18",
            opportunity: "High",
            actionHref: "/keywords",
          },
          {
            keyword: "l shape sofa cum bed",
            searchVolume: "14.1K",
            difficulty: 24,
            intent: "Transactional",
            currentRank: "#24",
            opportunity: "Medium",
            actionHref: "/keywords",
          },
        ],
        sources: [
          { id: "s-1", name: "SEO-10 Keyword Intelligence", freshness: "Checked today · 10:40 AM", type: "fresh" },
          { id: "s-2", name: "Google Search Console", freshness: "Synced 20 min ago", type: "fresh" },
        ],
        recommendedAction: {
          id: "rec-1",
          priority: "HIGH",
          title: "Optimize the existing Sofa Bed collection",
          description:
            "The /collections/sofa-bed page already has established domain signals and ranks on page 2 for high-intent queries. Adding targeted H2s, facet copy, and an FAQ accordion will unlock Top 10 rankings faster than a new URL.",
          relatedEntity: "Sofa Bed Collection",
          impact: "+2,400 projected monthly clicks",
          actionHref: "/opportunities",
        },
        actionLinks: [{ label: "View in Keywords →", href: "/keywords" }],
        followUpPrompts: [
          "How does Estre rank for these sofa bed terms?",
          "Which collection page should we optimize first?",
        ],
      },
    ],
  },
  {
    id: "conv-ranking-drop",
    clientId: "wexley",
    clientName: "Wexley",
    title: "Ranking drop investigation",
    timestamp: "9:18 AM",
    group: "TODAY",
    messages: [
      {
        id: "m-2-u",
        role: "user",
        content: "Why did sofa bed bangalore drop from 9 to 15?",
        timestamp: "9:16 AM",
      },
      {
        id: "m-2-m",
        role: "manager",
        content:
          "The query **sofa bed bangalore** moved from position #9 to #15 in the latest Bangalore regional crawl. Based on currently available telemetry, three contributing factors explain this shift:",
        timestamp: "9:18 AM",
        status: "completed",
        freshnessLabel: "Fresh · checked today 9:15 AM",
        rankingInsights: [
          {
            keyword: "sofa bed bangalore",
            currentPosition: 15,
            previousPosition: 9,
            change: 6,
            direction: "down",
            rankingUrl: "/collections/sofa-bed",
            actionHref: "/rankings",
          },
        ],
        sections: [
          {
            title: "Potential Contributing Factors",
            content:
              "• **Competitor SERP movement**: Estre refreshed their category schema and gained 3 positions into position #7.\n• **Page Performance Signal**: Target collection page TTFB degraded by 420ms following yesterday's promotional banner upload.\n• **SERP Feature Expansion**: Google inserted an extra local pack carousel above organic results.",
          },
        ],
        competitorInsights: [
          {
            competitorName: "Estre",
            keywordGaps: 8,
            rankingChanges: 3,
            recentSignal: "Sitemap modification activity detected",
            signalType: "Sitemap Modification",
            actionHref: "/competitors",
          },
        ],
        sources: [
          { id: "s-3", name: "SEO-11 Rank Checker", freshness: "Checked today · 9:15 AM", type: "fresh" },
          { id: "s-4", name: "SEO-13 Competitor Intelligence", freshness: "Updated 2 hours ago", type: "fresh" },
        ],
        recommendedAction: {
          id: "rec-2",
          priority: "HIGH",
          title: "Audit collection page media and review Estre's schema",
          description:
            "Compress recently uploaded hero assets on /collections/sofa-bed to restore load speed under 1.2s, and inject BreadcrumbList schema to reclaim Top 10 snippet visibility.",
          relatedEntity: "sofa bed bangalore (#15)",
          impact: "Reclaim estimated 340 monthly clicks",
          actionHref: "/rankings",
        },
        actionLinks: [{ label: "View in Rankings →", href: "/rankings" }],
        followUpPrompts: [
          "What changed on Estre's sofa category?",
          "Show affected products in this collection",
        ],
      },
    ],
  },
  {
    id: "conv-product-seo",
    clientId: "wexley",
    clientName: "Wexley",
    title: "Linea SEO audit",
    timestamp: "Yesterday, 4:20 PM",
    group: "YESTERDAY",
    messages: [
      {
        id: "m-3-u",
        role: "user",
        content: "Check Linea Product SEO.",
        timestamp: "Yesterday, 4:18 PM",
      },
      {
        id: "m-3-m",
        role: "manager",
        content:
          "I audited the **Linea Luxury Sofa** product page. While primary keyword density and URL slug structure are well-configured, image accessibility and internal link flow are holding back SERP performance.",
        timestamp: "Yesterday, 4:20 PM",
        status: "completed",
        freshnessLabel: "Crawled yesterday · 4:00 PM",
        productInsights: [
          {
            productName: "Linea Luxury Sofa",
            seoHealth: 76,
            maxHealth: 100,
            openIssuesCount: 3,
            highlightedIssues: [
              "7 gallery images missing descriptive ALT text",
              "Weak internal linking from parent collection and guides",
              "Meta description is 14 characters under optimal length",
            ],
            currentGscPosition: "#14 (custom sofa queries)",
            actionHref: "/products",
          },
        ],
        sources: [
          { id: "s-5", name: "SEO-12 Product SEO", freshness: "Updated yesterday", type: "cached" },
          { id: "s-6", name: "Shopify Store Catalog", freshness: "Synced yesterday", type: "cached" },
        ],
        recommendedAction: {
          id: "rec-3",
          priority: "HIGH",
          title: "Add ALT text to 7 product images and add collection cross-links",
          description:
            "Assign keyword-aligned ALT text (e.g. 'Linea Luxury 3-Seater Velvet Sofa in Emerald Green') and anchor 2 contextual internal links from the Velvet Sofa buying guide.",
          relatedEntity: "Linea Luxury Sofa (Health 76)",
          impact: "Estimated +18% Google Image and organic CTR",
          actionHref: "/products",
        },
        actionLinks: [{ label: "Open Product →", href: "/products" }],
        followUpPrompts: [
          "Check Silas L Shape Sofa next",
          "What keywords does Linea currently rank for?",
        ],
      },
    ],
  },
  {
    id: "conv-competitor",
    clientId: "wexley",
    clientName: "Wexley",
    title: "Estre activity",
    timestamp: "Yesterday, 2:10 PM",
    group: "YESTERDAY",
    messages: [
      {
        id: "m-4-u",
        role: "user",
        content: "What changed with Estre recently?",
        timestamp: "Yesterday, 2:08 PM",
      },
      {
        id: "m-4-m",
        role: "manager",
        content:
          "Our competitor intelligence crawler detected verified **website modification signals** and ranking movement for **Estre**. They currently hold 40 Top 10 positions across luxury home furnishing terms, with 8 keyword gaps where Wexley has no competing ranking URL.",
        timestamp: "Yesterday, 2:10 PM",
        status: "completed",
        freshnessLabel: "Signal verified yesterday · 2:00 PM",
        competitorInsights: [
          {
            competitorName: "Estre",
            keywordGaps: 8,
            rankingChanges: 3,
            recentSignal: "Sitemap modification activity detected across sofa category",
            signalType: "Sitemap Modification",
            actionHref: "/competitors",
          },
        ],
        sections: [
          {
            title: "Verified Intelligence Signals",
            content:
              "• **Sitemap Modification**: 4 URLs updated in Estre's primary collection sitemap.\n• **Ranking Movement**: Estre gained 3 positions on 'luxury sectional sofa bangalore' (#4).\n• **Keyword Gap**: Wexley lacks targeted pages for 8 queries where Estre captures first-page traffic.",
          },
        ],
        sources: [
          { id: "s-7", name: "SEO-13 Competitor Intelligence", freshness: "Updated 2 hours ago", type: "fresh" },
        ],
        recommendedAction: {
          id: "rec-4",
          priority: "MEDIUM",
          title: "Bridge top keyword gap: 'Luxury sectional sofa Bangalore'",
          description:
            "Estre ranks #4 for this 4,400/mo query. Creating a curated sectional sofa collection page will capture organic traffic currently monopolized by Estre.",
          relatedEntity: "Estre Keyword Gap",
          impact: "Target 4.4K monthly search pool",
          actionHref: "/competitors",
        },
        actionLinks: [{ label: "View Competitor →", href: "/competitors" }],
        followUpPrompts: [
          "Compare with Urban Ladder",
          "Show all 8 keyword gaps with Estre",
        ],
      },
    ],
  },
  {
    id: "conv-weekly-summary",
    clientId: "wexley",
    clientName: "Wexley",
    title: "Weekly SEO Summary",
    timestamp: "Oct 01",
    group: "PREVIOUS 7 DAYS",
    messages: [
      {
        id: "m-5-u",
        role: "user",
        content: "What should I know about SEO this week?",
        timestamp: "Oct 01, 5:28 PM",
      },
      {
        id: "m-5-m",
        role: "manager",
        content:
          "Here is your executive briefing for Wexley across organic search performance, ranking movements, product health, competitor changes, and pending tasks over the past 7 days:",
        timestamp: "Oct 01, 5:30 PM",
        status: "completed",
        freshnessLabel: "Generated Oct 01 · 5:30 PM",
        summaryMetrics: [
          {
            category: "Rankings",
            headline: "+5 Net Movements",
            details: "8 keywords improved, 3 declined. Strong momentum in dining tables.",
            metricLabel: "Top 10 Count",
            metricValue: "42 keywords",
            actionHref: "/rankings",
          },
          {
            category: "Keywords",
            headline: "5 High-Potential Clusters",
            details: "Sofa bed and sectional queries identified with under KD 20.",
            metricLabel: "Volume Unlocked",
            metricValue: "40.8K /mo",
            actionHref: "/keywords",
          },
          {
            category: "Products",
            headline: "3 Urgent Fixes",
            details: "Linea Luxury Sofa needs image ALT tags and internal link boost.",
            metricLabel: "Catalog Health",
            metricValue: "76 / 100",
            actionHref: "/products",
          },
          {
            category: "Competitors",
            headline: "Estre Signal Detected",
            details: "Sitemap modified and 3 ranking gains recorded in luxury category.",
            metricLabel: "Keyword Gaps",
            metricValue: "8 gaps",
            actionHref: "/competitors",
          },
          {
            category: "Tasks",
            headline: "3 Pending Approval",
            details: "High priority tasks queued for sofa bed and Linea image ALT fixes.",
            metricLabel: "Pending Tasks",
            metricValue: "7 pending",
            actionHref: "/tasks",
          },
        ],
        sources: [
          { id: "s-8", name: "SEO-14 Reporting", freshness: "Generated Oct 01", type: "fresh" },
          { id: "s-9", name: "Google Search Console", freshness: "Synced Oct 01", type: "cached" },
        ],
        recommendedAction: {
          id: "rec-5",
          priority: "HIGH",
          title: "Approve 3 pending high-priority tasks before Friday",
          description:
            "Tasks covering Linea image ALT fixes, sofa bed collection performance, and Estre gap analysis are pending approval.",
          relatedEntity: "Tasks Queue",
          actionHref: "/tasks",
        },
        actionLinks: [
          { label: "View in Rankings →", href: "/rankings" },
          { label: "View Report →", href: "/reports" },
        ],
      },
    ],
  },
];
