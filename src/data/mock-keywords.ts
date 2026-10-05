export type SearchIntent = "informational" | "commercial" | "transactional" | "navigational";

export type OpportunityLevel = "high" | "medium" | "low" | "none";

export type TargetMappingStatus = "mapped" | "unmapped" | "conflict" | "multiple";

export interface RankingHistoryPoint {
  date: string;
  position: number;
}

export interface RelatedKeywordItem {
  keyword: string;
  volume: number;
  position: number | null;
}

export interface RecommendedActionPlan {
  title: string;
  description: string;
  focusAreas: string[];
}

export interface KeywordItem {
  id: string;
  clientId: string;
  keyword: string;
  searchVolume: number | null;
  difficulty: number | null;
  cpc: number | null;
  intent: SearchIntent;
  cluster: string;
  currentPosition: number | null; // null represents "Not Ranking" (never 0)
  previousPosition: number | null;
  bestPosition: number | null;
  rankingUrl: string | null;
  targetUrl: string | null;
  targetStatus: TargetMappingStatus;
  opportunity: OpportunityLevel;
  lastAnalyzedAt: string;
  opportunitySummary: string;
  recommendedAction: RecommendedActionPlan;
  relatedKeywords: RelatedKeywordItem[];
  rankingHistory: {
    "30D": RankingHistoryPoint[];
    "3M": RankingHistoryPoint[];
    "6M": RankingHistoryPoint[];
  };
}

export interface KeywordKPIs {
  totalKeywords: number;
  totalKeywordsComparison: string;
  opportunities: number;
  opportunitiesComparison: string;
  ranking: number;
  rankingComparison: string;
  notRanking: number;
  notRankingComparison: string;
  highPriority: number;
  highPriorityComparison: string;
}

export interface KeywordClusterSummary {
  cluster: string;
  keywordCount: number;
  totalVolume: number;
  avgDifficulty: number;
  opportunitiesCount: number;
}

export const CLUSTERS_LIST = [
  "Sofa Beds",
  "Custom Sofas",
  "Luxury Sofas",
  "L Shape Sofas",
  "Recliners",
  "Furniture Bangalore",
  "Beds",
  "Dining",
] as const;

export const INTENTS_LIST: { label: string; value: SearchIntent }[] = [
  { label: "Informational", value: "informational" },
  { label: "Commercial", value: "commercial" },
  { label: "Transactional", value: "transactional" },
  { label: "Navigational", value: "navigational" },
];

export const WEXLEY_KEYWORD_KPIS: KeywordKPIs = {
  totalKeywords: 124,
  totalKeywordsComparison: "+18 this month",
  opportunities: 36,
  opportunitiesComparison: "8 new",
  ranking: 78,
  rankingComparison: "63%",
  notRanking: 46,
  notRankingComparison: "37%",
  highPriority: 14,
  highPriorityComparison: "Needs attention",
};

export const MOCK_KEYWORDS: KeywordItem[] = [
  {
    id: "kw-001",
    clientId: "wexley",
    keyword: "sofa bed bangalore",
    searchVolume: 4400,
    difficulty: 18,
    cpc: 24.3,
    intent: "transactional",
    cluster: "Sofa Beds",
    currentPosition: 15,
    previousPosition: 11,
    bestPosition: 8,
    rankingUrl: "/collections/sofa-bed",
    targetUrl: "/collections/sofa-bed",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "This keyword has strong transactional intent, manageable difficulty (KD 18) and an existing collection page already ranking on page two. High conversion affinity with direct purchase intent.",
    recommendedAction: {
      title: "Improve existing collection page toward Top 10",
      description:
        "Strengthen the Sofa Bed collection rather than creating a duplicate landing page. Add dimension guides, customer reviews schema, and internal contextual links.",
      focusAreas: [
        "Content depth & buying criteria matrix",
        "Contextual internal links from living room guides",
        "Title tag query alignment for Bangalore intent",
        "Image ALT coverage with size variants",
        "Relevant FAQs with FAQPage schema markup",
      ],
    },
    relatedKeywords: [
      { keyword: "sofa beds bangalore", volume: 2400, position: 12 },
      { keyword: "foldable sofa bed bangalore", volume: 1600, position: null },
      { keyword: "wooden sofa bed bangalore", volume: 6200, position: 18 },
      { keyword: "compact sofa cum bed", volume: 1900, position: 22 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 22 },
        { date: "Sep 08", position: 18 },
        { date: "Sep 15", position: 13 },
        { date: "Sep 22", position: 11 },
        { date: "Sep 29", position: 15 },
      ],
      "3M": [
        { date: "Jul 15", position: 34 },
        { date: "Aug 01", position: 28 },
        { date: "Aug 15", position: 21 },
        { date: "Sep 01", position: 22 },
        { date: "Sep 15", position: 13 },
        { date: "Sep 29", position: 15 },
      ],
      "6M": [
        { date: "May 01", position: 48 },
        { date: "Jun 01", position: 39 },
        { date: "Jul 01", position: 35 },
        { date: "Aug 01", position: 28 },
        { date: "Sep 01", position: 22 },
        { date: "Sep 29", position: 15 },
      ],
    },
  },
  {
    id: "kw-002",
    clientId: "wexley",
    keyword: "sofa bed under 5000",
    searchVolume: 8100,
    difficulty: 34,
    cpc: 18.5,
    intent: "commercial",
    cluster: "Sofa Beds",
    currentPosition: null, // Not Ranking
    previousPosition: null,
    bestPosition: null,
    rankingUrl: null,
    targetUrl: "/collections/budget-sofa-beds",
    targetStatus: "unmapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "High search demand with 8.1K monthly searches. Wexley does not currently rank for budget queries. Creating a value-tier sub-collection or buying guide can capture substantial top-of-funnel traffic.",
    recommendedAction: {
      title: "Establish entry-level price filtering landing experience",
      description:
        "Build a curated price-point landing view or guide contrasting long-term durability vs entry pricing to capture commercial budget searchers.",
      focusAreas: [
        "Create dedicated price facet landing page",
        "Target commercial comparison queries in H2 headers",
        "Add price range structured data",
        "Internal cross-links from standard collection",
      ],
    },
    relatedKeywords: [
      { keyword: "cheap sofa cum bed bangalore", volume: 3200, position: null },
      { keyword: "low price sofa bed online", volume: 4100, position: null },
      { keyword: "affordable foldable sofa bed", volume: 1800, position: 44 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 95 },
        { date: "Sep 08", position: 91 },
        { date: "Sep 15", position: 86 },
        { date: "Sep 22", position: 79 },
        { date: "Sep 29", position: 75 },
      ],
      "3M": [
        { date: "Jul 15", position: 100 },
        { date: "Aug 01", position: 98 },
        { date: "Aug 15", position: 92 },
        { date: "Sep 01", position: 95 },
        { date: "Sep 29", position: 75 },
      ],
      "6M": [
        { date: "May 01", position: 100 },
        { date: "Jul 01", position: 100 },
        { date: "Sep 29", position: 75 },
      ],
    },
  },
  {
    id: "kw-003",
    clientId: "wexley",
    keyword: "foldable sofa bed online",
    searchVolume: 5400,
    difficulty: 22,
    cpc: 22.0,
    intent: "transactional",
    cluster: "Sofa Beds",
    currentPosition: 24,
    previousPosition: 28,
    bestPosition: 21,
    rankingUrl: "/collections/sofa-bed",
    targetUrl: "/collections/sofa-bed/foldable",
    targetStatus: "conflict",
    opportunity: "medium",
    lastAnalyzedAt: "Yesterday",
    opportunitySummary:
      "Gaining momentum (+4 positions). Currently routed to generic sofa-bed collection, causing keyword cannibalization with broader terms.",
    recommendedAction: {
      title: "Resolve URL mapping conflict with folding tag facet",
      description:
        "Canonicalize or dedicate a subcategory filter page for folding mechanisms to avoid dilution of the main collection page.",
      focusAreas: [
        "Facet indexation for folding mechanism",
        "Specification table for folding dimensions",
        "Visual demonstration micro-video schema",
      ],
    },
    relatedKeywords: [
      { keyword: "foldable sofa cum bed", volume: 4200, position: 27 },
      { keyword: "folding foam sofa bed", volume: 1100, position: 31 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 33 },
        { date: "Sep 08", position: 30 },
        { date: "Sep 15", position: 29 },
        { date: "Sep 22", position: 28 },
        { date: "Sep 29", position: 24 },
      ],
      "3M": [
        { date: "Jul 15", position: 41 },
        { date: "Aug 01", position: 37 },
        { date: "Aug 15", position: 34 },
        { date: "Sep 01", position: 33 },
        { date: "Sep 29", position: 24 },
      ],
      "6M": [
        { date: "May 01", position: 52 },
        { date: "Jun 01", position: 46 },
        { date: "Jul 15", position: 41 },
        { date: "Sep 29", position: 24 },
      ],
    },
  },
  {
    id: "kw-004",
    clientId: "wexley",
    keyword: "wooden sofa bed bangalore",
    searchVolume: 6200,
    difficulty: 19,
    cpc: 26.4,
    intent: "commercial",
    cluster: "Sofa Beds",
    currentPosition: 18,
    previousPosition: 15,
    bestPosition: 14,
    rankingUrl: "/collections/wooden-sofa-bed",
    targetUrl: "/collections/wooden-sofa-bed",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Solid 6.2K volume with low difficulty (KD 19). Slight drop (-3 positions) due to competitor content refresh. Sheesham & Teak wood material intent is high margin for Wexley.",
    recommendedAction: {
      title: "Reclaim Top 15 position with wood species specifications",
      description:
        "Update product descriptions with wood finish details, warranty badges, and durability guarantees to match user search intent.",
      focusAreas: [
        "Highlight solid Sheesham & Teak hardwood framing",
        "Add warranty & termite protection certification badges",
        "Refresh localized Bangalore showroom availability",
      ],
    },
    relatedKeywords: [
      { keyword: "solid wood sofa cum bed", volume: 3800, position: 21 },
      { keyword: "teak wood sofa bed price", volume: 2200, position: 16 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 16 },
        { date: "Sep 08", position: 14 },
        { date: "Sep 15", position: 15 },
        { date: "Sep 22", position: 15 },
        { date: "Sep 29", position: 18 },
      ],
      "3M": [
        { date: "Jul 15", position: 24 },
        { date: "Aug 01", position: 19 },
        { date: "Sep 01", position: 16 },
        { date: "Sep 29", position: 18 },
      ],
      "6M": [
        { date: "May 01", position: 32 },
        { date: "Jul 01", position: 25 },
        { date: "Sep 29", position: 18 },
      ],
    },
  },
  {
    id: "kw-005",
    clientId: "wexley",
    keyword: "l shape sofa cum bed",
    searchVolume: 12100,
    difficulty: 42,
    cpc: 32.1,
    intent: "transactional",
    cluster: "L Shape Sofas",
    currentPosition: 8,
    previousPosition: 9,
    bestPosition: 6,
    rankingUrl: "/collections/l-shape-sofa-cum-bed",
    targetUrl: "/collections/l-shape-sofa-cum-bed",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Trophy keyword with 12.1K monthly searches already in Top 10 (Position 8). Moving from #8 to Top 3 would yield an estimated +1,400 monthly organic visits.",
    recommendedAction: {
      title: "Push from #8 into Top 3 with social proof and video guides",
      description:
        "High commercial leverage. Implement user-generated unboxing videos, expand convertible sectional FAQs, and build 2-3 contextual authority backlinks.",
      focusAreas: [
        "Include video transform demonstrations",
        "Add interactive room dimensions calculator",
        "Enhance Product Schema with in-stock Bangalore inventory",
      ],
    },
    relatedKeywords: [
      { keyword: "corner sofa bed bangalore", volume: 4800, position: 11 },
      { keyword: "l shaped pull out couch", volume: 3900, position: 14 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 12 },
        { date: "Sep 08", position: 11 },
        { date: "Sep 15", position: 9 },
        { date: "Sep 22", position: 9 },
        { date: "Sep 29", position: 8 },
      ],
      "3M": [
        { date: "Jul 15", position: 16 },
        { date: "Aug 01", position: 14 },
        { date: "Sep 01", position: 12 },
        { date: "Sep 29", position: 8 },
      ],
      "6M": [
        { date: "May 01", position: 24 },
        { date: "Jul 01", position: 17 },
        { date: "Sep 29", position: 8 },
      ],
    },
  },
  {
    id: "kw-006",
    clientId: "wexley",
    keyword: "custom sofa bangalore",
    searchVolume: 3600,
    difficulty: 15,
    cpc: 38.0,
    intent: "commercial",
    cluster: "Custom Sofas",
    currentPosition: 4,
    previousPosition: 4,
    bestPosition: 3,
    rankingUrl: "/services/custom-sofas",
    targetUrl: "/services/custom-sofas",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "2 days ago",
    opportunitySummary:
      "Stable top-tier position (#4) in custom furniture niche. Very high commercial CPC (₹38.00) indicates high customer acquisition value for bespoke orders.",
    recommendedAction: {
      title: "Defend #4 position & optimize for consultation bookings",
      description:
        "Retain lead position against aggregators by featuring actual Bangalore workshop imagery and instant design appointment booking widget.",
      focusAreas: [
        "Add studio consultation booking CTA schema",
        "Showcase customer fabric swatch picker",
        "Local business schema for Indiranagar & HSR studios",
      ],
    },
    relatedKeywords: [
      { keyword: "bespoke sofa makers bangalore", volume: 1800, position: 5 },
      { keyword: "made to order sofa bangalore", volume: 1200, position: 3 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 5 },
        { date: "Sep 08", position: 4 },
        { date: "Sep 15", position: 4 },
        { date: "Sep 22", position: 4 },
        { date: "Sep 29", position: 4 },
      ],
      "3M": [
        { date: "Jul 15", position: 7 },
        { date: "Aug 01", position: 5 },
        { date: "Sep 01", position: 5 },
        { date: "Sep 29", position: 4 },
      ],
      "6M": [
        { date: "May 01", position: 11 },
        { date: "Jul 01", position: 8 },
        { date: "Sep 29", position: 4 },
      ],
    },
  },
  {
    id: "kw-007",
    clientId: "wexley",
    keyword: "custom made sofa bangalore",
    searchVolume: 2900,
    difficulty: 16,
    cpc: 34.5,
    intent: "commercial",
    cluster: "Custom Sofas",
    currentPosition: 7,
    previousPosition: 10,
    bestPosition: 5,
    rankingUrl: "/services/custom-sofas",
    targetUrl: "/services/custom-sofas",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Surging query (+3 positions to #7). Direct intent for workshop manufacturing in Bangalore with very low difficulty (KD 16).",
    recommendedAction: {
      title: "Align custom process timeline on landing page",
      description:
        "Provide step-by-step transparency from 3D sketch to doorstep white-glove assembly within 14 business days.",
      focusAreas: [
        "Publish 5-step custom manufacturing timeline",
        "Embed client testimonial video reel",
        "Add FAQ on fabric durability (Martindale rub count)",
      ],
    },
    relatedKeywords: [
      { keyword: "custom upholstery sofa bangalore", volume: 950, position: 8 },
      { keyword: "tailored sofa bangalore", volume: 680, position: null },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 14 },
        { date: "Sep 08", position: 12 },
        { date: "Sep 15", position: 10 },
        { date: "Sep 22", position: 10 },
        { date: "Sep 29", position: 7 },
      ],
      "3M": [
        { date: "Jul 15", position: 19 },
        { date: "Aug 01", position: 15 },
        { date: "Sep 01", position: 14 },
        { date: "Sep 29", position: 7 },
      ],
      "6M": [
        { date: "May 01", position: 28 },
        { date: "Jul 01", position: 20 },
        { date: "Sep 29", position: 7 },
      ],
    },
  },
  {
    id: "kw-008",
    clientId: "wexley",
    keyword: "luxury sofa bangalore",
    searchVolume: 4800,
    difficulty: 28,
    cpc: 45.2,
    intent: "commercial",
    cluster: "Luxury Sofas",
    currentPosition: 12,
    previousPosition: 16,
    bestPosition: 10,
    rankingUrl: "/collections/luxury-living",
    targetUrl: "/collections/luxury-living",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "High commercial ticket value (CPC ₹45.20). Moved up 4 spots to position 12. Breaking into Page 1 Top 10 will drive high-AOV clientele.",
    recommendedAction: {
      title: "Elevate luxury visual merchandising and editorial copy",
      description:
        "Introduce designer collaborations, Italian top-grain leather callouts, and interior designer discount programme mentions.",
      focusAreas: [
        "Include material certification badges (Italian leather, velvet)",
        "Optimize page hero for ultra-fast LCP with WebP images",
        "Expand interior styling lookbook with shoppable tags",
      ],
    },
    relatedKeywords: [
      { keyword: "premium italian sofa bangalore", volume: 1500, position: 14 },
      { keyword: "high end modern couches", volume: 2100, position: 20 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 19 },
        { date: "Sep 08", position: 18 },
        { date: "Sep 15", position: 16 },
        { date: "Sep 22", position: 16 },
        { date: "Sep 29", position: 12 },
      ],
      "3M": [
        { date: "Jul 15", position: 25 },
        { date: "Aug 01", position: 22 },
        { date: "Sep 01", position: 19 },
        { date: "Sep 29", position: 12 },
      ],
      "6M": [
        { date: "May 01", position: 35 },
        { date: "Jul 01", position: 27 },
        { date: "Sep 29", position: 12 },
      ],
    },
  },
  {
    id: "kw-009",
    clientId: "wexley",
    keyword: "luxury sectional sofa bangalore",
    searchVolume: 2100,
    difficulty: 31,
    cpc: 42.0,
    intent: "commercial",
    cluster: "Luxury Sofas",
    currentPosition: 22,
    previousPosition: 19,
    bestPosition: 18,
    rankingUrl: "/collections/sectionals",
    targetUrl: "/collections/luxury-living/sectionals",
    targetStatus: "conflict",
    opportunity: "medium",
    lastAnalyzedAt: "3 days ago",
    opportunitySummary:
      "Subtle drop (-3 positions). The existing /collections/sectionals URL lacks explicit luxury branding, competing against discount sectionals.",
    recommendedAction: {
      title: "Differentiate premium sectionals from budget modular options",
      description:
        "Realign content to emphasize high-density feather fill and architectural layout configuration options.",
      focusAreas: [
        "Structure page for modular luxury layouts",
        "Add 360-degree interactive 3D model embed",
        "Add client designer portfolio case studies",
      ],
    },
    relatedKeywords: [
      { keyword: "designer sectional sofa bangalore", volume: 1100, position: 19 },
      { keyword: "large modular sectional sofa", volume: 2800, position: null },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 18 },
        { date: "Sep 08", position: 18 },
        { date: "Sep 15", position: 19 },
        { date: "Sep 22", position: 19 },
        { date: "Sep 29", position: 22 },
      ],
      "3M": [
        { date: "Jul 15", position: 22 },
        { date: "Aug 01", position: 20 },
        { date: "Sep 01", position: 18 },
        { date: "Sep 29", position: 22 },
      ],
      "6M": [
        { date: "May 01", position: 30 },
        { date: "Jul 01", position: 24 },
        { date: "Sep 29", position: 22 },
      ],
    },
  },
  {
    id: "kw-010",
    clientId: "wexley",
    keyword: "l shape sofa bangalore",
    searchVolume: 9800,
    difficulty: 38,
    cpc: 29.8,
    intent: "transactional",
    cluster: "L Shape Sofas",
    currentPosition: 6,
    previousPosition: 6,
    bestPosition: 4,
    rankingUrl: "/collections/l-shape-sofas",
    targetUrl: "/collections/l-shape-sofas",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Core money keyword with nearly 10K volume holding steady at #6. Moving into the top 3 will unlock major organic revenue.",
    recommendedAction: {
      title: "Enhance internal linking anchor texts to cement top 3 standing",
      description:
        "Create contextual links from living room design guides, category headers, and related modular sofa pages directly to this collection.",
      focusAreas: [
        "Internal link equity boost from high-traffic blog posts",
        "Add Bangalore free delivery and assembly guarantee banner",
        "Optimized product snippet rich results",
      ],
    },
    relatedKeywords: [
      { keyword: "corner sofa bangalore", volume: 4600, position: 9 },
      { keyword: "l shaped couch bangalore", volume: 3100, position: 8 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 7 },
        { date: "Sep 08", position: 6 },
        { date: "Sep 15", position: 6 },
        { date: "Sep 22", position: 6 },
        { date: "Sep 29", position: 6 },
      ],
      "3M": [
        { date: "Jul 15", position: 9 },
        { date: "Aug 01", position: 8 },
        { date: "Sep 01", position: 7 },
        { date: "Sep 29", position: 6 },
      ],
      "6M": [
        { date: "May 01", position: 15 },
        { date: "Jul 01", position: 10 },
        { date: "Sep 29", position: 6 },
      ],
    },
  },
  {
    id: "kw-011",
    clientId: "wexley",
    keyword: "best sofa store bangalore",
    searchVolume: 5200,
    difficulty: 25,
    cpc: 31.0,
    intent: "navigational",
    cluster: "Furniture Bangalore",
    currentPosition: 3,
    previousPosition: 2,
    bestPosition: 2,
    rankingUrl: "/about/bangalore-experience-center",
    targetUrl: "/about/bangalore-experience-center",
    targetStatus: "mapped",
    opportunity: "low",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Navigational showroom query in top 3. Well defended by the physical experience center page and Google Business Profile synergy.",
    recommendedAction: {
      title: "Maintain local citation health and review velocity",
      description:
        "Ensure consistent NAP (Name, Address, Phone) citations and integrate Google Maps embed with local landmark references.",
      focusAreas: [
        "LocalBusiness Schema validation",
        "Customer showroom photography updates",
        "Store hours and parking convenience FAQ",
      ],
    },
    relatedKeywords: [
      { keyword: "furniture store indiranagar", volume: 2900, position: 2 },
      { keyword: "sofa showroom near me bangalore", volume: 3800, position: 4 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 2 },
        { date: "Sep 08", position: 2 },
        { date: "Sep 15", position: 2 },
        { date: "Sep 22", position: 2 },
        { date: "Sep 29", position: 3 },
      ],
      "3M": [
        { date: "Jul 15", position: 3 },
        { date: "Aug 01", position: 3 },
        { date: "Sep 01", position: 2 },
        { date: "Sep 29", position: 3 },
      ],
      "6M": [
        { date: "May 01", position: 5 },
        { date: "Jul 01", position: 3 },
        { date: "Sep 29", position: 3 },
      ],
    },
  },
  {
    id: "kw-012",
    clientId: "wexley",
    keyword: "recliner sofa bangalore",
    searchVolume: 7400,
    difficulty: 29,
    cpc: 36.2,
    intent: "transactional",
    cluster: "Recliners",
    currentPosition: 14,
    previousPosition: 18,
    bestPosition: 12,
    rankingUrl: "/collections/recliners",
    targetUrl: "/collections/recliners",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Rapidly climbing (+4 positions to #14). High ticket items with power motor recliners generating high margins.",
    recommendedAction: {
      title: "Add motorized vs manual mechanism comparison guide",
      description:
        "Provide detailed buyer comparison table for motorized USB recliners vs manual latch mechanisms to satisfy transactional searchers.",
      focusAreas: [
        "Interactive motor warranty & ergonomics guide",
        "Mechanism durability testing certification data",
        "Customer video reviews of zero-gravity recliners",
      ],
    },
    relatedKeywords: [
      { keyword: "motorized recliner sofa bangalore", volume: 2800, position: 10 },
      { keyword: "leather recliner single seater", volume: 3400, position: 19 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 22 },
        { date: "Sep 08", position: 20 },
        { date: "Sep 15", position: 18 },
        { date: "Sep 22", position: 18 },
        { date: "Sep 29", position: 14 },
      ],
      "3M": [
        { date: "Jul 15", position: 31 },
        { date: "Aug 01", position: 26 },
        { date: "Sep 01", position: 22 },
        { date: "Sep 29", position: 14 },
      ],
      "6M": [
        { date: "May 01", position: 44 },
        { date: "Jul 01", position: 33 },
        { date: "Sep 29", position: 14 },
      ],
    },
  },
  {
    id: "kw-013",
    clientId: "wexley",
    keyword: "3 seater sofa bangalore",
    searchVolume: 8600,
    difficulty: 33,
    cpc: 27.5,
    intent: "transactional",
    cluster: "Custom Sofas",
    currentPosition: 19,
    previousPosition: 25,
    bestPosition: 17,
    rankingUrl: "/collections/3-seater-sofas",
    targetUrl: "/collections/3-seater-sofas",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Major upward leap (+6 positions to #19) crossing onto page two. Broad volume of 8.6K makes this a prime candidate for page-one push.",
    recommendedAction: {
      title: "Optimize sizing dimensions and apartment fit guidance",
      description:
        "Add a visual apartment floor plan guide showing standard Bangalore 2BHK/3BHK living room layouts with 3-seater placement.",
      focusAreas: [
        "Bangalore apartment layout fitment guide",
        "Add dimension filters (Length: 72in - 84in)",
        "Elevator passage dimensions advisory notice",
      ],
    },
    relatedKeywords: [
      { keyword: "fabric 3 seater sofa online", volume: 4100, position: 22 },
      { keyword: "wooden 3 seater sofa set", volume: 3900, position: 16 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 29 },
        { date: "Sep 08", position: 27 },
        { date: "Sep 15", position: 25 },
        { date: "Sep 22", position: 25 },
        { date: "Sep 29", position: 19 },
      ],
      "3M": [
        { date: "Jul 15", position: 38 },
        { date: "Aug 01", position: 32 },
        { date: "Sep 01", position: 29 },
        { date: "Sep 29", position: 19 },
      ],
      "6M": [
        { date: "May 01", position: 49 },
        { date: "Jul 01", position: 40 },
        { date: "Sep 29", position: 19 },
      ],
    },
  },
  {
    id: "kw-014",
    clientId: "wexley",
    keyword: "2 seater sofa bangalore",
    searchVolume: 4200,
    difficulty: 20,
    cpc: 21.0,
    intent: "transactional",
    cluster: "Custom Sofas",
    currentPosition: 11,
    previousPosition: 11,
    bestPosition: 9,
    rankingUrl: "/collections/2-seater-sofas",
    targetUrl: "/collections/2-seater-sofas",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "Yesterday",
    opportunitySummary:
      "Hovering just outside the Top 10 at #11 with low difficulty (KD 20). High relevance for compact apartments and studio homes.",
    recommendedAction: {
      title: "Push into Top 10 with compact space living content",
      description:
        "Include styling tips for balcony corners, bedroom nooks, and studio apartment setups to capture long-tail semantic variants.",
      focusAreas: [
        "Compact living spaces photo gallery",
        "Cross-sell pairing recommendations with accent armchairs",
        "Lightweight fabric variants overview",
      ],
    },
    relatedKeywords: [
      { keyword: "loveseat sofa bangalore", volume: 2300, position: 14 },
      { keyword: "small 2 seater couch", volume: 1900, position: 15 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 15 },
        { date: "Sep 08", position: 13 },
        { date: "Sep 15", position: 11 },
        { date: "Sep 22", position: 11 },
        { date: "Sep 29", position: 11 },
      ],
      "3M": [
        { date: "Jul 15", position: 21 },
        { date: "Aug 01", position: 17 },
        { date: "Sep 01", position: 15 },
        { date: "Sep 29", position: 11 },
      ],
      "6M": [
        { date: "May 01", position: 29 },
        { date: "Jul 01", position: 22 },
        { date: "Sep 29", position: 11 },
      ],
    },
  },
  {
    id: "kw-015",
    clientId: "wexley",
    keyword: "sofa for small living room",
    searchVolume: 6800,
    difficulty: 27,
    cpc: 23.5,
    intent: "informational",
    cluster: "Sofa Beds",
    currentPosition: 38,
    previousPosition: 45,
    bestPosition: 35,
    rankingUrl: "/journal/small-living-room-sofas",
    targetUrl: "/journal/small-living-room-sofas",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "2 days ago",
    opportunitySummary:
      "Informational query climbing steadily (+7 positions to #38). Strong editorial content piece that funnels searchers into compact sofa and sofa-bed collections.",
    recommendedAction: {
      title: "Upgrade editorial guide with shoppable product embeds",
      description:
        "Embed dynamic product cards inside the blog article showing live prices, dimensions, and direct add-to-cart buttons.",
      focusAreas: [
        "Shoppable editorial layout",
        "Comparison table of 5 best space-saving sofas",
        "Author bio with interior design credentials",
      ],
    },
    relatedKeywords: [
      { keyword: "space saving furniture bangalore", volume: 3400, position: 41 },
      { keyword: "compact couch ideas for apartments", volume: 2200, position: 52 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 52 },
        { date: "Sep 08", position: 48 },
        { date: "Sep 15", position: 45 },
        { date: "Sep 22", position: 45 },
        { date: "Sep 29", position: 38 },
      ],
      "3M": [
        { date: "Jul 15", position: 68 },
        { date: "Aug 01", position: 59 },
        { date: "Sep 01", position: 52 },
        { date: "Sep 29", position: 38 },
      ],
      "6M": [
        { date: "May 01", position: 85 },
        { date: "Jul 01", position: 71 },
        { date: "Sep 29", position: 38 },
      ],
    },
  },
  {
    id: "kw-016",
    clientId: "wexley",
    keyword: "modular sofa bangalore",
    searchVolume: 3100,
    difficulty: 24,
    cpc: 35.0,
    intent: "commercial",
    cluster: "Custom Sofas",
    currentPosition: 9,
    previousPosition: 7,
    bestPosition: 5,
    rankingUrl: "/collections/modular-sofas",
    targetUrl: "/collections/modular-sofas",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Ranked #9 inside top 10, slightly slipped (-2 positions). High commercial purchase intent with buyers configuring custom section configurations.",
    recommendedAction: {
      title: "Regain lost ground with interactive module configurator preview",
      description:
        "Add interactive graphics demonstrating how ottoman, corner, and armless modules interlock.",
      focusAreas: [
        "Visual module interlocking explanation",
        "Fabric spill resistance video demo",
        "Customer configuration gallery",
      ],
    },
    relatedKeywords: [
      { keyword: "interlocking sectional couch", volume: 1400, position: 12 },
      { keyword: "expandable modular sofa", volume: 1800, position: 11 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 6 },
        { date: "Sep 08", position: 6 },
        { date: "Sep 15", position: 7 },
        { date: "Sep 22", position: 7 },
        { date: "Sep 29", position: 9 },
      ],
      "3M": [
        { date: "Jul 15", position: 8 },
        { date: "Aug 01", position: 7 },
        { date: "Sep 01", position: 6 },
        { date: "Sep 29", position: 9 },
      ],
      "6M": [
        { date: "May 01", position: 14 },
        { date: "Jul 01", position: 9 },
        { date: "Sep 29", position: 9 },
      ],
    },
  },
  {
    id: "kw-017",
    clientId: "wexley",
    keyword: "premium sofa bangalore",
    searchVolume: 2400,
    difficulty: 21,
    cpc: 40.5,
    intent: "commercial",
    cluster: "Luxury Sofas",
    currentPosition: 16,
    previousPosition: 20,
    bestPosition: 14,
    rankingUrl: "/collections/luxury-living",
    targetUrl: "/collections/luxury-living",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "Yesterday",
    opportunitySummary:
      "Healthy improvement (+4 positions to #16). High CPC and clear high-end intent from discerning Bangalore buyers.",
    recommendedAction: {
      title: "Strengthen luxury semantic cluster",
      description:
        "Cross-link with custom fabric guides, architectural portfolio items, and showroom VIP appointment booking.",
      focusAreas: [
        "Internal cross-links from luxury living editorial",
        "High-res zoomable fabric weave details",
        "VIP in-home consultation promo",
      ],
    },
    relatedKeywords: [
      { keyword: "luxury leather sofa bangalore", volume: 1700, position: 15 },
      { keyword: "designer living room furniture", volume: 3200, position: 28 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 24 },
        { date: "Sep 08", position: 22 },
        { date: "Sep 15", position: 20 },
        { date: "Sep 22", position: 20 },
        { date: "Sep 29", position: 16 },
      ],
      "3M": [
        { date: "Jul 15", position: 30 },
        { date: "Aug 01", position: 26 },
        { date: "Sep 01", position: 24 },
        { date: "Sep 29", position: 16 },
      ],
      "6M": [
        { date: "May 01", position: 41 },
        { date: "Jul 01", position: 32 },
        { date: "Sep 29", position: 16 },
      ],
    },
  },
  {
    id: "kw-018",
    clientId: "wexley",
    keyword: "buy sofa online bangalore",
    searchVolume: 11500,
    difficulty: 45,
    cpc: 33.8,
    intent: "transactional",
    cluster: "Furniture Bangalore",
    currentPosition: 28,
    previousPosition: 32,
    bestPosition: 24,
    rankingUrl: "/shop",
    targetUrl: "/shop/sofas",
    targetStatus: "multiple",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Enormous volume (11.5K) with transactional purchase intent. Currently mapped vaguely to general /shop root, leading to multiple URLs competing against each other in SERPs.",
    recommendedAction: {
      title: "Consolidate canonical ranking signals onto dedicated /shop/sofas hub",
      description:
        "Fix multiple URL cannibalization between /shop, /collections/sofas, and category roots. Set clear canonicals and 301 redirects where needed.",
      focusAreas: [
        "Resolve multiple URL SERP rotation",
        "Add comprehensive category filter breadcrumbs",
        "Add Bangalore checkout trust badges (COD, Free Return)",
      ],
    },
    relatedKeywords: [
      { keyword: "online sofa shopping bangalore", volume: 4300, position: 33 },
      { keyword: "order couch online karnataka", volume: 1800, position: 45 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 36 },
        { date: "Sep 08", position: 34 },
        { date: "Sep 15", position: 32 },
        { date: "Sep 22", position: 32 },
        { date: "Sep 29", position: 28 },
      ],
      "3M": [
        { date: "Jul 15", position: 46 },
        { date: "Aug 01", position: 40 },
        { date: "Sep 01", position: 36 },
        { date: "Sep 29", position: 28 },
      ],
      "6M": [
        { date: "May 01", position: 60 },
        { date: "Jul 01", position: 49 },
        { date: "Sep 29", position: 28 },
      ],
    },
  },
  {
    id: "kw-019",
    clientId: "wexley",
    keyword: "king size bed with storage bangalore",
    searchVolume: 5900,
    difficulty: 32,
    cpc: 28.2,
    intent: "transactional",
    cluster: "Beds",
    currentPosition: 17,
    previousPosition: 19,
    bestPosition: 15,
    rankingUrl: "/collections/beds/king-storage",
    targetUrl: "/collections/beds/king-storage",
    targetStatus: "mapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "High purchase conversion rate. Hydraulic storage mechanism queries have doubled over last 6 months in urban Bangalore apartments.",
    recommendedAction: {
      title: "Promote hydraulic lifting mechanism safety certifications",
      description:
        "Highlight German gas-lift hydraulics and smooth zero-noise operation with detailed warranty specifications.",
      focusAreas: [
        "Hydraulic lift safety mechanism explanation",
        "Mattress pairing dimension guide",
        "Bangalore bedroom assembly warranty",
      ],
    },
    relatedKeywords: [
      { keyword: "hydraulic storage bed bangalore", volume: 3800, position: 12 },
      { keyword: "wooden king bed with drawers", volume: 2400, position: 23 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 23 },
        { date: "Sep 08", position: 20 },
        { date: "Sep 15", position: 19 },
        { date: "Sep 22", position: 19 },
        { date: "Sep 29", position: 17 },
      ],
      "3M": [
        { date: "Jul 15", position: 32 },
        { date: "Aug 01", position: 27 },
        { date: "Sep 01", position: 23 },
        { date: "Sep 29", position: 17 },
      ],
      "6M": [
        { date: "May 01", position: 45 },
        { date: "Jul 01", position: 35 },
        { date: "Sep 29", position: 17 },
      ],
    },
  },
  {
    id: "kw-020",
    clientId: "wexley",
    keyword: "solid wood dining table 6 seater",
    searchVolume: 4700,
    difficulty: 26,
    cpc: 30.0,
    intent: "transactional",
    cluster: "Dining",
    currentPosition: 21,
    previousPosition: 26,
    bestPosition: 20,
    rankingUrl: "/collections/dining/6-seater-tables",
    targetUrl: "/collections/dining/6-seater-tables",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "Yesterday",
    opportunitySummary:
      "Moved up 5 spots to #21 right on the edge of page two. High order value category with strong holiday season surge.",
    recommendedAction: {
      title: "Add chair combination bundle savings options",
      description:
        "Provide bundle discounts when buying dining table with 6 matching upholstered dining chairs.",
      focusAreas: [
        "Dining set bundle configuration widget",
        "Heat & water stain resistant lacquer details",
        "Detailed seating clearance diagram",
      ],
    },
    relatedKeywords: [
      { keyword: "teak wood dining set bangalore", volume: 3100, position: 18 },
      { keyword: "sheesham dining table 6 seater", volume: 2600, position: 25 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 30 },
        { date: "Sep 08", position: 28 },
        { date: "Sep 15", position: 26 },
        { date: "Sep 22", position: 26 },
        { date: "Sep 29", position: 21 },
      ],
      "3M": [
        { date: "Jul 15", position: 40 },
        { date: "Aug 01", position: 34 },
        { date: "Sep 01", position: 30 },
        { date: "Sep 29", position: 21 },
      ],
      "6M": [
        { date: "May 01", position: 55 },
        { date: "Jul 01", position: 42 },
        { date: "Sep 29", position: 21 },
      ],
    },
  },
  {
    id: "kw-021",
    clientId: "wexley",
    keyword: "electric recliner chair single",
    searchVolume: 3200,
    difficulty: 17,
    cpc: 31.5,
    intent: "commercial",
    cluster: "Recliners",
    currentPosition: null, // Not Ranking
    previousPosition: null,
    bestPosition: null,
    rankingUrl: null,
    targetUrl: "/collections/recliners/single-motorized",
    targetStatus: "unmapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Untapped commercial opportunity (KD 17). Wexley has 4 motorized single recliner models in stock but no dedicated landing page matching this explicit query.",
    recommendedAction: {
      title: "Launch targeted category landing page for single motorized recliners",
      description:
        "Create dedicated URL with elderly-friendly ergonomics guidance, power lift mechanisms, and remote control features.",
      focusAreas: [
        "Launch /collections/recliners/single-motorized URL",
        "Add Medical/Orthopedic comfort schema",
        "Include video walkthrough of power controls",
      ],
    },
    relatedKeywords: [
      { keyword: "power lift recliner chair", volume: 1800, position: null },
      { keyword: "orthopedic recliner bangalore", volume: 1400, position: null },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 98 },
        { date: "Sep 08", position: 94 },
        { date: "Sep 15", position: 89 },
        { date: "Sep 22", position: 85 },
        { date: "Sep 29", position: 81 },
      ],
      "3M": [
        { date: "Jul 15", position: 100 },
        { date: "Aug 01", position: 99 },
        { date: "Sep 01", position: 98 },
        { date: "Sep 29", position: 81 },
      ],
      "6M": [
        { date: "May 01", position: 100 },
        { date: "Jul 01", position: 100 },
        { date: "Sep 29", position: 81 },
      ],
    },
  },
  {
    id: "kw-022",
    clientId: "wexley",
    keyword: "teak wood bed with hydraulic storage",
    searchVolume: 2800,
    difficulty: 23,
    cpc: 29.0,
    intent: "transactional",
    cluster: "Beds",
    currentPosition: 14,
    previousPosition: 13,
    bestPosition: 11,
    rankingUrl: "/collections/beds/teak-hydraulic",
    targetUrl: "/collections/beds/teak-hydraulic",
    targetStatus: "mapped",
    opportunity: "medium",
    lastAnalyzedAt: "3 days ago",
    opportunitySummary:
      "Consistent performer at #14. High buyer intent for genuine Burma and CP teak wood varieties.",
    recommendedAction: {
      title: "Add certificate of timber origin and wood grain closeups",
      description:
        "Assure buyers of genuine teak grain with high-resolution photography and anti-warp guarantee.",
      focusAreas: [
        "Teak origin transparency notes",
        "Grain close-up interactive zoom",
        "Lifetime structural warranty badge",
      ],
    },
    relatedKeywords: [
      { keyword: "burma teak bed bangalore", volume: 1200, position: 17 },
      { keyword: "cp teak double bed price", volume: 900, position: null },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 15 },
        { date: "Sep 08", position: 14 },
        { date: "Sep 15", position: 13 },
        { date: "Sep 22", position: 13 },
        { date: "Sep 29", position: 14 },
      ],
      "3M": [
        { date: "Jul 15", position: 18 },
        { date: "Aug 01", position: 16 },
        { date: "Sep 01", position: 15 },
        { date: "Sep 29", position: 14 },
      ],
      "6M": [
        { date: "May 01", position: 24 },
        { date: "Jul 01", position: 19 },
        { date: "Sep 29", position: 14 },
      ],
    },
  },
  {
    id: "kw-023",
    clientId: "wexley",
    keyword: "sheesham wood dining table set 4 seater",
    searchVolume: 3500,
    difficulty: 21,
    cpc: 25.0,
    intent: "transactional",
    cluster: "Dining",
    currentPosition: null, // Not Ranking
    previousPosition: null,
    bestPosition: null,
    rankingUrl: null,
    targetUrl: "/collections/dining/4-seater-sheesham",
    targetStatus: "unmapped",
    opportunity: "high",
    lastAnalyzedAt: "Today",
    opportunitySummary:
      "Strong volume (3.5K) for compact family dining. Low difficulty (KD 21). Currently not ranking due to absence of specific 4-seater Sheesham facet.",
    recommendedAction: {
      title: "Create Sheesham material filter landing page for 4-seaters",
      description:
        "Index material facet with rich product cards and customer home photography to rapidly capture page one positions.",
      focusAreas: [
        "Launch faceted category URL with canonical tag",
        "Add compact dining room spatial layout guides",
        "Customer living room photo gallery",
      ],
    },
    relatedKeywords: [
      { keyword: "small dining table 4 seater bangalore", volume: 2200, position: 29 },
      { keyword: "sheesham wood furniture shop near me", volume: 3800, position: null },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 99 },
        { date: "Sep 08", position: 96 },
        { date: "Sep 15", position: 91 },
        { date: "Sep 22", position: 88 },
        { date: "Sep 29", position: 84 },
      ],
      "3M": [
        { date: "Jul 15", position: 100 },
        { date: "Aug 01", position: 99 },
        { date: "Sep 01", position: 99 },
        { date: "Sep 29", position: 84 },
      ],
      "6M": [
        { date: "May 01", position: 100 },
        { date: "Jul 01", position: 100 },
        { date: "Sep 29", position: 84 },
      ],
    },
  },
  {
    id: "kw-024",
    clientId: "wexley",
    keyword: "modern minimalist sectional couch",
    searchVolume: 1900,
    difficulty: 35,
    cpc: 36.0,
    intent: "commercial",
    cluster: "Luxury Sofas",
    currentPosition: 31,
    previousPosition: 30,
    bestPosition: 27,
    rankingUrl: "/collections/luxury-living",
    targetUrl: "/collections/luxury-living/minimalist",
    targetStatus: "conflict",
    opportunity: "low",
    lastAnalyzedAt: "4 days ago",
    opportunitySummary:
      "Aesthetic specific term ranking on page 4. Lower immediate commercial ROI than localized Bangalore queries.",
    recommendedAction: {
      title: "Integrate minimalist design philosophy in luxury lookbook",
      description:
        "Feature minimalist living room case studies with clean architectural lines and neutral color palettes.",
      focusAreas: [
        "Minimalist aesthetic curation",
        "Neutral linen & bouclé fabric options",
        "Low-profile silhouette callouts",
      ],
    },
    relatedKeywords: [
      { keyword: "scandinavian sofa bangalore", volume: 1600, position: 26 },
      { keyword: "japandi style living room sofa", volume: 1100, position: 40 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 32 },
        { date: "Sep 08", position: 31 },
        { date: "Sep 15", position: 30 },
        { date: "Sep 22", position: 30 },
        { date: "Sep 29", position: 31 },
      ],
      "3M": [
        { date: "Jul 15", position: 37 },
        { date: "Aug 01", position: 34 },
        { date: "Sep 01", position: 32 },
        { date: "Sep 29", position: 31 },
      ],
      "6M": [
        { date: "May 01", position: 48 },
        { date: "Jul 01", position: 39 },
        { date: "Sep 29", position: 31 },
      ],
    },
  },
  {
    id: "kw-025",
    clientId: "wexley",
    keyword: "sofa fabric replacement bangalore",
    searchVolume: 1700,
    difficulty: 14,
    cpc: 19.0,
    intent: "navigational",
    cluster: "Custom Sofas",
    currentPosition: 5,
    previousPosition: 5,
    bestPosition: 4,
    rankingUrl: "/services/reupholstery",
    targetUrl: "/services/reupholstery",
    targetStatus: "mapped",
    opportunity: "low",
    lastAnalyzedAt: "5 days ago",
    opportunitySummary:
      "Service query holding solid at #5. Feeds high margin reupholstery and bespoke fabric restoration business.",
    recommendedAction: {
      title: "Add fabric swatch catalog and estimate calculator",
      description:
        "Allow visitors to calculate approximate reupholstery yardage based on sofa type (2-seater, 3-seater, L-shape).",
      focusAreas: [
        "Interactive reupholstery cost estimator",
        "Fabric stain-resistant swatch gallery",
        "Doorstep pickup and delivery details",
      ],
    },
    relatedKeywords: [
      { keyword: "sofa reupholstery indiranagar", volume: 850, position: 3 },
      { keyword: "couch cushion replacement bangalore", volume: 920, position: 6 },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 01", position: 6 },
        { date: "Sep 08", position: 5 },
        { date: "Sep 15", position: 5 },
        { date: "Sep 22", position: 5 },
        { date: "Sep 29", position: 5 },
      ],
      "3M": [
        { date: "Jul 15", position: 8 },
        { date: "Aug 01", position: 6 },
        { date: "Sep 01", position: 6 },
        { date: "Sep 29", position: 5 },
      ],
      "6M": [
        { date: "May 01", position: 12 },
        { date: "Jul 01", position: 8 },
        { date: "Sep 29", position: 5 },
      ],
    },
  },
  {
    id: "kw-026",
    clientId: "wexley",
    keyword: "bunk bed with desk underneath bangalore",
    searchVolume: 2200,
    difficulty: null, // Partial data example: null difficulty
    cpc: null, // Partial data example: null cpc
    intent: "commercial",
    cluster: "Beds",
    currentPosition: null, // Not Ranking
    previousPosition: null,
    bestPosition: null,
    rankingUrl: null,
    targetUrl: null, // Partial data example: null target
    targetStatus: "unmapped",
    opportunity: "none",
    lastAnalyzedAt: "Never", // Partial data example: Never analyzed
    opportunitySummary:
      "Newly discovered query in space-saving children furniture. Data intelligence is currently calculating difficulty score and auction CPC metrics.",
    recommendedAction: {
      title: "Evaluate children furniture catalog expansion",
      description:
        "Collect initial search volume trend data before designing manufacturing prototypes.",
      focusAreas: [
        "Market demand feasibility analysis",
        "Child safety standard requirements check",
      ],
    },
    relatedKeywords: [
      { keyword: "loft bed with study table", volume: 1500, position: null },
      { keyword: "kids bunk bed solid wood", volume: 2100, position: null },
    ],
    rankingHistory: {
      "30D": [],
      "3M": [],
      "6M": [],
    },
  },
];

export const MOCK_CLUSTERS_SUMMARY: KeywordClusterSummary[] = [
  {
    cluster: "Sofa Beds",
    keywordCount: 28,
    totalVolume: 40800,
    avgDifficulty: 17,
    opportunitiesCount: 9,
  },
  {
    cluster: "Custom Sofas",
    keywordCount: 18,
    totalVolume: 22400,
    avgDifficulty: 24,
    opportunitiesCount: 6,
  },
  {
    cluster: "L Shape Sofas",
    keywordCount: 22,
    totalVolume: 34200,
    avgDifficulty: 38,
    opportunitiesCount: 8,
  },
  {
    cluster: "Luxury Sofas",
    keywordCount: 15,
    totalVolume: 16500,
    avgDifficulty: 29,
    opportunitiesCount: 5,
  },
  {
    cluster: "Recliners",
    keywordCount: 14,
    totalVolume: 18900,
    avgDifficulty: 27,
    opportunitiesCount: 4,
  },
  {
    cluster: "Furniture Bangalore",
    keywordCount: 12,
    totalVolume: 24600,
    avgDifficulty: 32,
    opportunitiesCount: 3,
  },
  {
    cluster: "Beds",
    keywordCount: 10,
    totalVolume: 13800,
    avgDifficulty: 28,
    opportunitiesCount: 3,
  },
  {
    cluster: "Dining",
    keywordCount: 8,
    totalVolume: 11200,
    avgDifficulty: 25,
    opportunitiesCount: 2,
  },
];

// Helper formatting utilities
export function formatVolume(volume: number | null): string {
  if (volume === null || volume === undefined) return "—";
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return volume.toLocaleString();
}

export function formatCpc(cpc: number | null, currency = "₹"): string {
  if (cpc === null || cpc === undefined) return "—";
  return `${currency}${cpc.toFixed(2)}`;
}

export function getDifficultyDescriptor(kd: number | null): {
  label: string;
  variant: "easy" | "moderate" | "hard" | "very-hard" | "na";
  colorClass: string;
} {
  if (kd === null || kd === undefined) {
    return { label: "Not Available", variant: "na", colorClass: "text-slate-400 bg-slate-100 dark:bg-slate-800" };
  }
  if (kd <= 20) {
    return { label: "Easy", variant: "easy", colorClass: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/60 dark:border-emerald-800" };
  }
  if (kd <= 40) {
    return { label: "Moderate", variant: "moderate", colorClass: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/60 dark:border-amber-800" };
  }
  if (kd <= 60) {
    return { label: "Hard", variant: "hard", colorClass: "text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-400 dark:bg-orange-950/60 dark:border-orange-800" };
  }
  return { label: "Very Hard", variant: "very-hard", colorClass: "text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/60 dark:border-rose-800" };
}

export function getPositionDelta(current: number | null, previous: number | null): {
  type: "up" | "down" | "same" | "new" | "none";
  label: string;
  diff: number | null;
} {
  if (current === null) {
    return { type: "none", label: "—", diff: null };
  }
  if (previous === null) {
    return { type: "new", label: "New", diff: null };
  }
  // In SEO ranking: lower position number is better! E.g. moving from 15 to 11 is UP 4!
  const diff = previous - current;
  if (diff > 0) {
    return { type: "up", label: `↑ ${diff}`, diff };
  }
  if (diff < 0) {
    return { type: "down", label: `↓ ${Math.abs(diff)}`, diff: Math.abs(diff) };
  }
  return { type: "same", label: "—", diff: 0 };
}
