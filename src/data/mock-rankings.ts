export type RankingStatus =
  | "improved"
  | "declined"
  | "no_change"
  | "new"
  | "dropped_out"
  | "not_ranking";

export type MovementAlert =
  | "entered_top_3"
  | "entered_top_10"
  | "left_top_10"
  | "new_ranking"
  | "dropped_out"
  | "large_drop"
  | null;

export type TargetMappingStatus = "mapped" | "unmapped" | "conflict" | "multiple";

export type SearchIntent = "informational" | "commercial" | "transactional" | "navigational";

export interface RankingHistoryPoint {
  date: string;
  position: number;
}

export interface RecentMovementItem {
  date: string;
  position: number | null;
  changeText: string;
  type: "up" | "down" | "same" | "new" | "dropped";
}

export interface SerpCompetitor {
  rank: number;
  title: string;
  domain: string;
}

export interface SerpSnapshotData {
  above: SerpCompetitor[];
  current: { rank: number; title: string; domain: string; url: string };
  below: SerpCompetitor[];
}

export interface RankingItem {
  id: string;
  clientId: string;
  keyword: string;
  currentPosition: number | null; // null for Not Ranking or Dropped Out
  previousPosition: number | null;
  bestPosition: number | null;
  change: number | null; // positive = improved (lower rank number), negative = declined, 0 = same
  movementType: RankingStatus;
  alert: MovementAlert;
  rankingUrl: string | null;
  targetUrl: string | null;
  targetStatus: TargetMappingStatus;
  cluster: string;
  intent: SearchIntent;
  lastCheckedAt: string; // e.g. "Today 5:30 PM"
  lastCheckedCategory: "today" | "yesterday" | "last_7_days" | "older";
  movementInsight: string;
  recentMovement: RecentMovementItem[];
  rankingHistory: {
    "30D": RankingHistoryPoint[];
    "3M": RankingHistoryPoint[];
    "6M": RankingHistoryPoint[];
    "1Y": RankingHistoryPoint[];
  };
  serpSnapshot?: SerpSnapshotData;
  source?: "seo11_live" | "gsc_fallback";
  historySource?: "seo11_live" | "gsc_fallback";
}

export interface RankingsKPIs {
  tracked: number;
  top3: number;
  top10: number;
  top20: number;
  improved: number;
  declined: number;
  newCount: number;
  droppedOut: number;
}

export interface DistributionBucket {
  id: string;
  label: string;
  count: number;
  rangeLabel: string;
  colorClass: string;
  barColor: string;
}

export const WEXLEY_RANKINGS_KPIS: RankingsKPIs = {
  tracked: 124,
  top3: 14,
  top10: 42,
  top20: 68,
  improved: 8,
  declined: 3,
  newCount: 5,
  droppedOut: 1,
};

export const WEXLEY_RANKING_KPIS = WEXLEY_RANKINGS_KPIS;

export const WEXLEY_RANKING_DISTRIBUTION: DistributionBucket[] = [
  {
    id: "top-3",
    label: "Top 3",
    count: 14,
    rangeLabel: "Pos 1–3",
    colorClass: "text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-900",
    barColor: "#2563eb",
  },
  {
    id: "4-10",
    label: "4–10",
    count: 28,
    rangeLabel: "Pos 4–10",
    colorClass: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-900",
    barColor: "#10b981",
  },
  {
    id: "11-20",
    label: "11–20",
    count: 26,
    rangeLabel: "Pos 11–20",
    colorClass: "text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:border-sky-900",
    barColor: "#0ea5e9",
  },
  {
    id: "21-50",
    label: "21–50",
    count: 31,
    rangeLabel: "Pos 21–50",
    colorClass: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-900",
    barColor: "#f59e0b",
  },
  {
    id: "51-100",
    label: "51–100",
    count: 15,
    rangeLabel: "Pos 51–100",
    colorClass: "text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-300 dark:bg-orange-950/60 dark:border-orange-900",
    barColor: "#f97316",
  },
  {
    id: "not-ranking",
    label: "Not Ranking",
    count: 10,
    rangeLabel: "100+ / Unranked",
    colorClass: "text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700",
    barColor: "#64748b",
  },
];

export const MOCK_RANKINGS: RankingItem[] = [
  {
    id: "rnk-001",
    clientId: "wexley",
    keyword: "sofa bed bangalore",
    currentPosition: 15,
    previousPosition: 11,
    bestPosition: 8,
    change: -4,
    movementType: "declined",
    alert: "large_drop",
    rankingUrl: "/collections/sofa-bed",
    targetUrl: "/collections/sofa-bed",
    targetStatus: "mapped",
    cluster: "Sofa Beds",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "This keyword declined 4 positions since the previous check (from #11 to #15). Competitor URL updates pushed Urban Ladder and Pepperfry ahead in the Bangalore regional SERP pack.",
    recentMovement: [
      { date: "Oct 5", position: 15, changeText: "↓ 4 positions", type: "down" },
      { date: "Sep 28", position: 11, changeText: "↑ 2 positions", type: "up" },
      { date: "Sep 21", position: 13, changeText: "↑ 5 positions", type: "up" },
      { date: "Sep 14", position: 18, changeText: "↑ 4 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 22 },
        { date: "Sep 12", position: 18 },
        { date: "Sep 19", position: 13 },
        { date: "Sep 26", position: 11 },
        { date: "Oct 05", position: 15 },
      ],
      "3M": [
        { date: "Jul 15", position: 34 },
        { date: "Aug 01", position: 28 },
        { date: "Aug 15", position: 21 },
        { date: "Sep 01", position: 22 },
        { date: "Sep 19", position: 13 },
        { date: "Oct 05", position: 15 },
      ],
      "6M": [
        { date: "May 01", position: 48 },
        { date: "Jun 01", position: 39 },
        { date: "Jul 01", position: 35 },
        { date: "Aug 01", position: 28 },
        { date: "Sep 01", position: 22 },
        { date: "Oct 05", position: 15 },
      ],
      "1Y": [
        { date: "Nov 25", position: 65 },
        { date: "Jan 26", position: 55 },
        { date: "Apr 26", position: 44 },
        { date: "Jul 26", position: 31 },
        { date: "Oct 26", position: 15 },
      ],
    },
    serpSnapshot: {
      above: [
        { rank: 13, title: "Pepperfry - Multi-Functional Sofa Cum Beds in Bangalore", domain: "pepperfry.com" },
        { rank: 14, title: "Urban Ladder - Modern Folding Sofa Beds Bangalore", domain: "urbanladder.com" },
      ],
      current: {
        rank: 15,
        title: "Wexley Bangalore - Handcrafted Sofa Beds & Convertibles",
        domain: "wexley.in",
        url: "/collections/sofa-bed",
      },
      below: [
        { rank: 16, title: "Wooden Street - Wooden Sofa Cum Beds Bangalore Store", domain: "woodenstreet.com" },
      ],
    },
  },
  {
    id: "rnk-002",
    clientId: "wexley",
    keyword: "custom sofa bangalore",
    currentPosition: 4,
    previousPosition: 4,
    bestPosition: 3,
    change: 0,
    movementType: "no_change",
    alert: null,
    rankingUrl: "/services/custom-sofas",
    targetUrl: "/services/custom-sofas",
    targetStatus: "mapped",
    cluster: "Custom Sofas",
    intent: "commercial",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Position held steady at #4 for the second consecutive week. Strong local authority signals defend page one placement against national aggregators.",
    recentMovement: [
      { date: "Oct 5", position: 4, changeText: "No change", type: "same" },
      { date: "Sep 28", position: 4, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 5, changeText: "↑ 1 position", type: "up" },
      { date: "Sep 14", position: 5, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 5 },
        { date: "Sep 12", position: 5 },
        { date: "Sep 19", position: 4 },
        { date: "Sep 26", position: 4 },
        { date: "Oct 05", position: 4 },
      ],
      "3M": [
        { date: "Jul 15", position: 7 },
        { date: "Aug 01", position: 5 },
        { date: "Sep 01", position: 5 },
        { date: "Oct 05", position: 4 },
      ],
      "6M": [
        { date: "May 01", position: 11 },
        { date: "Jul 01", position: 8 },
        { date: "Sep 01", position: 5 },
        { date: "Oct 05", position: 4 },
      ],
      "1Y": [
        { date: "Nov 25", position: 18 },
        { date: "Feb 26", position: 14 },
        { date: "Jun 26", position: 9 },
        { date: "Oct 26", position: 4 },
      ],
    },
    serpSnapshot: {
      above: [
        { rank: 2, title: "Looking Good Furniture - Bangalore Custom Couches", domain: "lookinggoodfurniture.com" },
        { rank: 3, title: "Urban Ladder Bespoke Furniture Bangalore", domain: "urbanladder.com" },
      ],
      current: {
        rank: 4,
        title: "Wexley - Custom Made Sofas in Bangalore | Tailored Furniture",
        domain: "wexley.in",
        url: "/services/custom-sofas",
      },
      below: [
        { rank: 5, title: "Fabindia Custom Upholstery & Furniture Services", domain: "fabindia.com" },
      ],
    },
  },
  {
    id: "rnk-003",
    clientId: "wexley",
    keyword: "luxury sofa bangalore",
    currentPosition: 12,
    previousPosition: 16,
    bestPosition: 10,
    change: 4,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/luxury-living",
    targetUrl: "/collections/luxury-living",
    targetStatus: "mapped",
    cluster: "Luxury Sofas",
    intent: "commercial",
    lastCheckedAt: "Today 10:15 AM",
    lastCheckedCategory: "today",
    movementInsight:
      "This keyword improved 4 positions since the previous check (from #16 to #12), approaching the Page 1 Top 10 threshold following new interior styling lookbook updates.",
    recentMovement: [
      { date: "Oct 5", position: 12, changeText: "↑ 4 positions", type: "up" },
      { date: "Sep 28", position: 16, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 18, changeText: "↑ 2 positions", type: "up" },
      { date: "Sep 14", position: 20, changeText: "↑ 3 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 22 },
        { date: "Sep 12", position: 20 },
        { date: "Sep 19", position: 18 },
        { date: "Sep 26", position: 16 },
        { date: "Oct 05", position: 12 },
      ],
      "3M": [
        { date: "Jul 15", position: 28 },
        { date: "Aug 01", position: 24 },
        { date: "Sep 01", position: 22 },
        { date: "Oct 05", position: 12 },
      ],
      "6M": [
        { date: "May 01", position: 35 },
        { date: "Jul 01", position: 29 },
        { date: "Oct 05", position: 12 },
      ],
      "1Y": [
        { date: "Nov 25", position: 45 },
        { date: "Apr 26", position: 32 },
        { date: "Oct 26", position: 12 },
      ],
    },
  },
  {
    id: "rnk-004",
    clientId: "wexley",
    keyword: "l shape sofa bangalore",
    currentPosition: 6,
    previousPosition: 6,
    bestPosition: 4,
    change: 0,
    movementType: "no_change",
    alert: null,
    rankingUrl: "/collections/l-shape-sofas",
    targetUrl: "/collections/l-shape-sofas",
    targetStatus: "mapped",
    cluster: "L Shape Sofas",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Held steady at #6 inside the Page 1 Top 10 for two consecutive checks. Close distance to Top 3 positions makes this high priority for defensive link equity.",
    recentMovement: [
      { date: "Oct 5", position: 6, changeText: "No change", type: "same" },
      { date: "Sep 28", position: 6, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 7, changeText: "↑ 1 position", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 7 },
        { date: "Sep 12", position: 7 },
        { date: "Sep 19", position: 6 },
        { date: "Sep 26", position: 6 },
        { date: "Oct 05", position: 6 },
      ],
      "3M": [
        { date: "Jul 15", position: 9 },
        { date: "Aug 01", position: 8 },
        { date: "Oct 05", position: 6 },
      ],
      "6M": [
        { date: "May 01", position: 15 },
        { date: "Aug 01", position: 8 },
        { date: "Oct 05", position: 6 },
      ],
      "1Y": [
        { date: "Nov 25", position: 22 },
        { date: "May 26", position: 15 },
        { date: "Oct 26", position: 6 },
      ],
    },
  },
  {
    id: "rnk-005",
    clientId: "wexley",
    keyword: "l shape sofa cum bed",
    currentPosition: 8,
    previousPosition: 14,
    bestPosition: 6,
    change: 6,
    movementType: "improved",
    alert: "entered_top_10",
    rankingUrl: "/collections/l-shape-sofa-cum-bed",
    targetUrl: "/collections/l-shape-sofa-cum-bed",
    targetStatus: "mapped",
    cluster: "L Shape Sofas",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Breakthrough movement! This keyword improved 6 positions (from #14 to #8), officially entering the Top 10 page one pack.",
    recentMovement: [
      { date: "Oct 5", position: 8, changeText: "↑ 6 positions (Entered Top 10)", type: "up" },
      { date: "Sep 28", position: 14, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 16, changeText: "↑ 2 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 18 },
        { date: "Sep 12", position: 16 },
        { date: "Sep 19", position: 14 },
        { date: "Sep 26", position: 14 },
        { date: "Oct 05", position: 8 },
      ],
      "3M": [
        { date: "Jul 15", position: 24 },
        { date: "Aug 15", position: 19 },
        { date: "Oct 05", position: 8 },
      ],
      "6M": [
        { date: "May 01", position: 31 },
        { date: "Aug 15", position: 19 },
        { date: "Oct 05", position: 8 },
      ],
      "1Y": [
        { date: "Nov 25", position: 42 },
        { date: "May 26", position: 31 },
        { date: "Oct 26", position: 8 },
      ],
    },
    serpSnapshot: {
      above: [
        { rank: 6, title: "IKEA India - Modular L-Shaped Sofa Beds", domain: "ikea.com" },
        { rank: 7, title: "Pepperfry - Wooden L Shape Sofa Cum Bed Designs", domain: "pepperfry.com" },
      ],
      current: {
        rank: 8,
        title: "Wexley - L Shape Sofa Cum Bed | Convertible Sectionals",
        domain: "wexley.in",
        url: "/collections/l-shape-sofa-cum-bed",
      },
      below: [
        { rank: 9, title: "Wakefit - Corner Sectional Sofa Beds Online", domain: "wakefit.co" },
      ],
    },
  },
  {
    id: "rnk-006",
    clientId: "wexley",
    keyword: "recliner sofa bangalore",
    currentPosition: 14,
    previousPosition: 18,
    bestPosition: 12,
    change: 4,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/recliners",
    targetUrl: "/collections/recliners",
    targetStatus: "mapped",
    cluster: "Recliners",
    intent: "transactional",
    lastCheckedAt: "Today 10:15 AM",
    lastCheckedCategory: "today",
    movementInsight:
      "This keyword advanced 4 positions (from #18 to #14). Power-motor mechanism specifications added to collection page helped match search intent.",
    recentMovement: [
      { date: "Oct 5", position: 14, changeText: "↑ 4 positions", type: "up" },
      { date: "Sep 28", position: 18, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 20, changeText: "↑ 3 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 23 },
        { date: "Sep 12", position: 20 },
        { date: "Sep 19", position: 18 },
        { date: "Sep 26", position: 18 },
        { date: "Oct 05", position: 14 },
      ],
      "3M": [
        { date: "Jul 15", position: 31 },
        { date: "Aug 15", position: 25 },
        { date: "Oct 05", position: 14 },
      ],
      "6M": [
        { date: "May 01", position: 44 },
        { date: "Aug 15", position: 25 },
        { date: "Oct 05", position: 14 },
      ],
      "1Y": [
        { date: "Nov 25", position: 52 },
        { date: "Jun 26", position: 35 },
        { date: "Oct 26", position: 14 },
      ],
    },
  },
  {
    id: "rnk-007",
    clientId: "wexley",
    keyword: "3 seater sofa bangalore",
    currentPosition: 19,
    previousPosition: 25,
    bestPosition: 17,
    change: 6,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/3-seater-sofas",
    targetUrl: "/collections/3-seater-sofas",
    targetStatus: "mapped",
    cluster: "Custom Sofas",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Significant upward climb (+6 positions from #25 to #19), moving onto page two after apartment living sizing matrix was published.",
    recentMovement: [
      { date: "Oct 5", position: 19, changeText: "↑ 6 positions", type: "up" },
      { date: "Sep 28", position: 25, changeText: "↑ 2 positions", type: "up" },
      { date: "Sep 21", position: 27, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 29 },
        { date: "Sep 12", position: 27 },
        { date: "Sep 19", position: 25 },
        { date: "Sep 26", position: 25 },
        { date: "Oct 05", position: 19 },
      ],
      "3M": [
        { date: "Jul 15", position: 38 },
        { date: "Aug 15", position: 32 },
        { date: "Oct 05", position: 19 },
      ],
      "6M": [
        { date: "May 01", position: 49 },
        { date: "Aug 15", position: 32 },
        { date: "Oct 05", position: 19 },
      ],
      "1Y": [
        { date: "Nov 25", position: 60 },
        { date: "Jun 26", position: 40 },
        { date: "Oct 26", position: 19 },
      ],
    },
  },
  {
    id: "rnk-008",
    clientId: "wexley",
    keyword: "2 seater sofa bangalore",
    currentPosition: 11,
    previousPosition: 11,
    bestPosition: 9,
    change: 0,
    movementType: "no_change",
    alert: null,
    rankingUrl: "/collections/2-seater-sofas",
    targetUrl: "/collections/2-seater-sofas",
    targetStatus: "mapped",
    cluster: "Custom Sofas",
    intent: "transactional",
    lastCheckedAt: "Yesterday",
    lastCheckedCategory: "yesterday",
    movementInsight:
      "Holding steady at #11 just outside the Top 10 cutoff. Slight boost in internal link anchor equity is expected to push this into page one.",
    recentMovement: [
      { date: "Oct 4", position: 11, changeText: "No change", type: "same" },
      { date: "Sep 28", position: 11, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 13, changeText: "↑ 2 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 15 },
        { date: "Sep 12", position: 13 },
        { date: "Sep 19", position: 11 },
        { date: "Sep 26", position: 11 },
        { date: "Oct 04", position: 11 },
      ],
      "3M": [
        { date: "Jul 15", position: 21 },
        { date: "Aug 15", position: 17 },
        { date: "Oct 04", position: 11 },
      ],
      "6M": [
        { date: "May 01", position: 29 },
        { date: "Aug 15", position: 17 },
        { date: "Oct 04", position: 11 },
      ],
      "1Y": [
        { date: "Nov 25", position: 35 },
        { date: "May 26", position: 25 },
        { date: "Oct 26", position: 11 },
      ],
    },
  },
  {
    id: "rnk-009",
    clientId: "wexley",
    keyword: "sofa bed under 5000",
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    change: null,
    movementType: "not_ranking",
    alert: null,
    rankingUrl: null,
    targetUrl: "/collections/budget-sofa-beds",
    targetStatus: "unmapped",
    cluster: "Sofa Beds",
    intent: "commercial",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Not currently ranking within the tracked Top 100 SERP results. No dedicated entry-tier price landing page currently exists on Wexley.",
    recentMovement: [
      { date: "Oct 5", position: null, changeText: "Not Ranking", type: "same" },
      { date: "Sep 28", position: null, changeText: "Not Ranking", type: "same" },
    ],
    rankingHistory: {
      "30D": [],
      "3M": [],
      "6M": [],
      "1Y": [],
    },
  },
  {
    id: "rnk-010",
    clientId: "wexley",
    keyword: "buy sofa online bangalore",
    currentPosition: 28,
    previousPosition: 32,
    bestPosition: 24,
    change: 4,
    movementType: "improved",
    alert: null,
    rankingUrl: "/shop",
    targetUrl: "/shop/sofas",
    targetStatus: "multiple",
    cluster: "Furniture Bangalore",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Gained 4 positions (from #32 to #28). Multiple URLs (/shop and /collections/sofas) continue to alternate in SERP indexation.",
    recentMovement: [
      { date: "Oct 5", position: 28, changeText: "↑ 4 positions", type: "up" },
      { date: "Sep 28", position: 32, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 34, changeText: "↑ 2 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 36 },
        { date: "Sep 12", position: 34 },
        { date: "Sep 19", position: 32 },
        { date: "Sep 26", position: 32 },
        { date: "Oct 05", position: 28 },
      ],
      "3M": [
        { date: "Jul 15", position: 46 },
        { date: "Aug 15", position: 40 },
        { date: "Oct 05", position: 28 },
      ],
      "6M": [
        { date: "May 01", position: 60 },
        { date: "Aug 15", position: 40 },
        { date: "Oct 05", position: 28 },
      ],
      "1Y": [
        { date: "Nov 25", position: 75 },
        { date: "Jun 26", position: 52 },
        { date: "Oct 26", position: 28 },
      ],
    },
  },
  {
    id: "rnk-011",
    clientId: "wexley",
    keyword: "custom made sofa bangalore",
    currentPosition: 7,
    previousPosition: 10,
    bestPosition: 5,
    change: 3,
    movementType: "improved",
    alert: "entered_top_10",
    rankingUrl: "/services/custom-sofas",
    targetUrl: "/services/custom-sofas",
    targetStatus: "mapped",
    cluster: "Custom Sofas",
    intent: "commercial",
    lastCheckedAt: "Today 10:15 AM",
    lastCheckedCategory: "today",
    movementInsight:
      "Advanced 3 spots into the Top 10 (from #10 to #7). Strong customer review velocity on Google Business profile positively correlates with workshop query gains.",
    recentMovement: [
      { date: "Oct 5", position: 7, changeText: "↑ 3 positions (Entered Top 10)", type: "up" },
      { date: "Sep 28", position: 10, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 12, changeText: "↑ 2 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 14 },
        { date: "Sep 12", position: 12 },
        { date: "Sep 19", position: 10 },
        { date: "Sep 26", position: 10 },
        { date: "Oct 05", position: 7 },
      ],
      "3M": [
        { date: "Jul 15", position: 19 },
        { date: "Aug 15", position: 15 },
        { date: "Oct 05", position: 7 },
      ],
      "6M": [
        { date: "May 01", position: 28 },
        { date: "Aug 15", position: 15 },
        { date: "Oct 05", position: 7 },
      ],
      "1Y": [
        { date: "Nov 25", position: 38 },
        { date: "Jun 26", position: 22 },
        { date: "Oct 26", position: 7 },
      ],
    },
    serpSnapshot: {
      above: [
        { rank: 5, title: "Looking Good Furniture - Bangalore Bespoke Couches", domain: "lookinggoodfurniture.com" },
        { rank: 6, title: "Woodkraft - Custom Sofa Makers Bangalore", domain: "woodkraft.in" },
      ],
      current: {
        rank: 7,
        title: "Wexley Custom Made Sofas - Handcrafted Furniture Bangalore",
        domain: "wexley.in",
        url: "/services/custom-sofas",
      },
      below: [
        { rank: 8, title: "Sofa Crafters Indiranagar Bangalore", domain: "sofacrafters.com" },
      ],
    },
  },
  {
    id: "rnk-012",
    clientId: "wexley",
    keyword: "luxury sectional sofa bangalore",
    currentPosition: 22,
    previousPosition: 19,
    bestPosition: 18,
    change: -3,
    movementType: "declined",
    alert: null,
    rankingUrl: "/collections/sectionals",
    targetUrl: "/collections/luxury-living/sectionals",
    targetStatus: "conflict",
    cluster: "Luxury Sofas",
    intent: "commercial",
    lastCheckedAt: "3 days ago",
    lastCheckedCategory: "last_7_days",
    movementInsight:
      "Slipped 3 spots (from #19 to #22). Current ranking page (/collections/sectionals) lacks luxury tier schema, triggering keyword conflict with generic budget sectionals.",
    recentMovement: [
      { date: "Oct 2", position: 22, changeText: "↓ 3 positions", type: "down" },
      { date: "Sep 28", position: 19, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 18 },
        { date: "Sep 12", position: 18 },
        { date: "Sep 19", position: 19 },
        { date: "Sep 26", position: 19 },
        { date: "Oct 02", position: 22 },
      ],
      "3M": [
        { date: "Jul 15", position: 22 },
        { date: "Aug 15", position: 20 },
        { date: "Oct 02", position: 22 },
      ],
      "6M": [
        { date: "May 01", position: 30 },
        { date: "Oct 02", position: 22 },
      ],
      "1Y": [
        { date: "Nov 25", position: 39 },
        { date: "Oct 26", position: 22 },
      ],
    },
  },
  {
    id: "rnk-013",
    clientId: "wexley",
    keyword: "best sofa store bangalore",
    currentPosition: 3,
    previousPosition: 2,
    bestPosition: 2,
    change: -1,
    movementType: "declined",
    alert: null,
    rankingUrl: "/about/bangalore-experience-center",
    targetUrl: "/about/bangalore-experience-center",
    targetStatus: "mapped",
    cluster: "Furniture Bangalore",
    intent: "navigational",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Minor 1 spot fluctuation (from #2 to #3) within the coveted Top 3 bracket. Showroom physical visit signals remain exceedingly strong.",
    recentMovement: [
      { date: "Oct 5", position: 3, changeText: "↓ 1 position", type: "down" },
      { date: "Sep 28", position: 2, changeText: "No change", type: "same" },
      { date: "Sep 21", position: 2, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 2 },
        { date: "Sep 12", position: 2 },
        { date: "Sep 19", position: 2 },
        { date: "Sep 26", position: 2 },
        { date: "Oct 05", position: 3 },
      ],
      "3M": [
        { date: "Jul 15", position: 3 },
        { date: "Aug 15", position: 2 },
        { date: "Oct 05", position: 3 },
      ],
      "6M": [
        { date: "May 01", position: 5 },
        { date: "Oct 05", position: 3 },
      ],
      "1Y": [
        { date: "Nov 25", position: 8 },
        { date: "Oct 26", position: 3 },
      ],
    },
    serpSnapshot: {
      above: [
        { rank: 1, title: "Top 10 Furniture Stores in Bangalore - Justdial Guide", domain: "justdial.com" },
        { rank: 2, title: "Pepperfry Studio Experience Centers Bangalore", domain: "pepperfry.com" },
      ],
      current: {
        rank: 3,
        title: "Wexley Bangalore Experience Center - Premium Living Store",
        domain: "wexley.in",
        url: "/about/bangalore-experience-center",
      },
      below: [
        { rank: 4, title: "Urban Ladder Showroom Indiranagar Bangalore", domain: "urbanladder.com" },
      ],
    },
  },
  {
    id: "rnk-014",
    clientId: "wexley",
    keyword: "premium sofa bangalore",
    currentPosition: 16,
    previousPosition: 20,
    bestPosition: 14,
    change: 4,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/luxury-living",
    targetUrl: "/collections/luxury-living",
    targetStatus: "mapped",
    cluster: "Luxury Sofas",
    intent: "commercial",
    lastCheckedAt: "Yesterday",
    lastCheckedCategory: "yesterday",
    movementInsight:
      "Improved 4 positions (from #20 to #16). High average order value keyword gaining visibility following luxury collection meta tag refresh.",
    recentMovement: [
      { date: "Oct 4", position: 16, changeText: "↑ 4 positions", type: "up" },
      { date: "Sep 28", position: 20, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 24 },
        { date: "Sep 12", position: 22 },
        { date: "Sep 19", position: 20 },
        { date: "Sep 26", position: 20 },
        { date: "Oct 04", position: 16 },
      ],
      "3M": [
        { date: "Jul 15", position: 30 },
        { date: "Aug 15", position: 26 },
        { date: "Oct 04", position: 16 },
      ],
      "6M": [
        { date: "May 01", position: 41 },
        { date: "Oct 04", position: 16 },
      ],
      "1Y": [
        { date: "Nov 25", position: 55 },
        { date: "Oct 26", position: 16 },
      ],
    },
  },
  {
    id: "rnk-015",
    clientId: "wexley",
    keyword: "wooden sofa bed bangalore",
    currentPosition: 18,
    previousPosition: 15,
    bestPosition: 14,
    change: -3,
    movementType: "declined",
    alert: null,
    rankingUrl: "/collections/wooden-sofa-bed",
    targetUrl: "/collections/wooden-sofa-bed",
    targetStatus: "mapped",
    cluster: "Sofa Beds",
    intent: "commercial",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Declined 3 positions (from #15 to #18). Sheesham and Teak wood terms became more competitive with WoodenStreet launching a localized Bangalore discount campaign.",
    recentMovement: [
      { date: "Oct 5", position: 18, changeText: "↓ 3 positions", type: "down" },
      { date: "Sep 28", position: 15, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 16 },
        { date: "Sep 12", position: 14 },
        { date: "Sep 19", position: 15 },
        { date: "Sep 26", position: 15 },
        { date: "Oct 05", position: 18 },
      ],
      "3M": [
        { date: "Jul 15", position: 24 },
        { date: "Aug 15", position: 19 },
        { date: "Oct 05", position: 18 },
      ],
      "6M": [
        { date: "May 01", position: 32 },
        { date: "Oct 05", position: 18 },
      ],
      "1Y": [
        { date: "Nov 25", position: 45 },
        { date: "Oct 26", position: 18 },
      ],
    },
  },
  {
    id: "rnk-016",
    clientId: "wexley",
    keyword: "modular sofa bangalore",
    currentPosition: 9,
    previousPosition: 7,
    bestPosition: 5,
    change: -2,
    movementType: "declined",
    alert: null,
    rankingUrl: "/collections/modular-sofas",
    targetUrl: "/collections/modular-sofas",
    targetStatus: "mapped",
    cluster: "Custom Sofas",
    intent: "commercial",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Slight decline of 2 positions (from #7 to #9) while maintaining top 10 presence. Reclaiming #7 will require interlocking configuration video schema.",
    recentMovement: [
      { date: "Oct 5", position: 9, changeText: "↓ 2 positions", type: "down" },
      { date: "Sep 28", position: 7, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 6 },
        { date: "Sep 12", position: 6 },
        { date: "Sep 19", position: 7 },
        { date: "Sep 26", position: 7 },
        { date: "Oct 05", position: 9 },
      ],
      "3M": [
        { date: "Jul 15", position: 8 },
        { date: "Aug 15", position: 7 },
        { date: "Oct 05", position: 9 },
      ],
      "6M": [
        { date: "May 01", position: 14 },
        { date: "Oct 05", position: 9 },
      ],
      "1Y": [
        { date: "Nov 25", position: 25 },
        { date: "Oct 26", position: 9 },
      ],
    },
  },
  {
    id: "rnk-017",
    clientId: "wexley",
    keyword: "electric recliner chair single",
    currentPosition: 18,
    previousPosition: null,
    bestPosition: 18,
    change: null,
    movementType: "new",
    alert: "new_ranking",
    rankingUrl: "/collections/recliners/single-motorized",
    targetUrl: "/collections/recliners/single-motorized",
    targetStatus: "mapped",
    cluster: "Recliners",
    intent: "commercial",
    lastCheckedAt: "Today 10:15 AM",
    lastCheckedCategory: "today",
    movementInsight:
      "Newly detected ranking! Ranked #18 directly into page two upon inaugural crawler indexing of the single motorized recliner collection.",
    recentMovement: [
      { date: "Oct 5", position: 18, changeText: "New Ranking at #18", type: "new" },
    ],
    rankingHistory: {
      "30D": [{ date: "Oct 05", position: 18 }],
      "3M": [{ date: "Oct 05", position: 18 }],
      "6M": [{ date: "Oct 05", position: 18 }],
      "1Y": [{ date: "Oct 05", position: 18 }],
    },
  },
  {
    id: "rnk-018",
    clientId: "wexley",
    keyword: "hydraulic storage bed bangalore",
    currentPosition: 12,
    previousPosition: null,
    bestPosition: 12,
    change: null,
    movementType: "new",
    alert: "new_ranking",
    rankingUrl: "/collections/beds/king-storage",
    targetUrl: "/collections/beds/king-storage",
    targetStatus: "mapped",
    cluster: "Beds",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Newly detected ranking! Landed at position #12 following deployment of German gas-lift hydraulic safety documentation.",
    recentMovement: [
      { date: "Oct 5", position: 12, changeText: "New Ranking at #12", type: "new" },
    ],
    rankingHistory: {
      "30D": [{ date: "Oct 05", position: 12 }],
      "3M": [{ date: "Oct 05", position: 12 }],
      "6M": [{ date: "Oct 05", position: 12 }],
      "1Y": [{ date: "Oct 05", position: 12 }],
    },
  },
  {
    id: "rnk-019",
    clientId: "wexley",
    keyword: "cheap sofa cum bed bangalore",
    currentPosition: null,
    previousPosition: 48,
    bestPosition: 42,
    change: null,
    movementType: "dropped_out",
    alert: "dropped_out",
    rankingUrl: null,
    targetUrl: "/collections/budget-sofa-beds",
    targetStatus: "unmapped",
    cluster: "Sofa Beds",
    intent: "commercial",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Dropped out of the tracked Top 100 ranking results (previously ranked #48). Lack of explicit budget-tier pricing filter caused algorithmic displacement.",
    recentMovement: [
      { date: "Oct 5", position: null, changeText: "Dropped Out (was #48)", type: "dropped" },
      { date: "Sep 28", position: 48, changeText: "↓ 6 positions", type: "down" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 42 },
        { date: "Sep 12", position: 44 },
        { date: "Sep 19", position: 48 },
        { date: "Sep 28", position: 48 },
      ],
      "3M": [
        { date: "Jul 15", position: 55 },
        { date: "Aug 15", position: 46 },
        { date: "Sep 28", position: 48 },
      ],
      "6M": [{ date: "May 01", position: 60 }],
      "1Y": [{ date: "Nov 25", position: 70 }],
    },
  },
  {
    id: "rnk-020",
    clientId: "wexley",
    keyword: "king size bed with storage bangalore",
    currentPosition: 17,
    previousPosition: 19,
    bestPosition: 15,
    change: 2,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/beds/king-storage",
    targetUrl: "/collections/beds/king-storage",
    targetStatus: "mapped",
    cluster: "Beds",
    intent: "transactional",
    lastCheckedAt: "Today 5:30 PM",
    lastCheckedCategory: "today",
    movementInsight:
      "Moved up 2 spots (from #19 to #17). High conversion intent with consistent buyer traction in urban Bangalore apartment clusters.",
    recentMovement: [
      { date: "Oct 5", position: 17, changeText: "↑ 2 positions", type: "up" },
      { date: "Sep 28", position: 19, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 23 },
        { date: "Sep 12", position: 20 },
        { date: "Sep 19", position: 19 },
        { date: "Sep 26", position: 19 },
        { date: "Oct 05", position: 17 },
      ],
      "3M": [{ date: "Jul 15", position: 32 }, { date: "Oct 05", position: 17 }],
      "6M": [{ date: "May 01", position: 45 }, { date: "Oct 05", position: 17 }],
      "1Y": [{ date: "Nov 25", position: 58 }, { date: "Oct 26", position: 17 }],
    },
  },
  {
    id: "rnk-021",
    clientId: "wexley",
    keyword: "solid wood dining table 6 seater",
    currentPosition: 21,
    previousPosition: 26,
    bestPosition: 20,
    change: 5,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/dining/6-seater-tables",
    targetUrl: "/collections/dining/6-seater-tables",
    targetStatus: "mapped",
    cluster: "Dining",
    intent: "transactional",
    lastCheckedAt: "Yesterday",
    lastCheckedCategory: "yesterday",
    movementInsight:
      "Climbed 5 positions (from #26 to #21) on the cusp of page two ahead of seasonal dining set demand.",
    recentMovement: [
      { date: "Oct 4", position: 21, changeText: "↑ 5 positions", type: "up" },
      { date: "Sep 28", position: 26, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 30 },
        { date: "Sep 12", position: 28 },
        { date: "Sep 19", position: 26 },
        { date: "Sep 26", position: 26 },
        { date: "Oct 04", position: 21 },
      ],
      "3M": [{ date: "Jul 15", position: 40 }, { date: "Oct 04", position: 21 }],
      "6M": [{ date: "May 01", position: 55 }, { date: "Oct 04", position: 21 }],
      "1Y": [{ date: "Nov 25", position: 68 }, { date: "Oct 26", position: 21 }],
    },
  },
  {
    id: "rnk-022",
    clientId: "wexley",
    keyword: "teak wood bed with hydraulic storage",
    currentPosition: 14,
    previousPosition: 13,
    bestPosition: 11,
    change: -1,
    movementType: "declined",
    alert: null,
    rankingUrl: "/collections/beds/teak-hydraulic",
    targetUrl: "/collections/beds/teak-hydraulic",
    targetStatus: "mapped",
    cluster: "Beds",
    intent: "transactional",
    lastCheckedAt: "3 days ago",
    lastCheckedCategory: "last_7_days",
    movementInsight:
      "Minor 1 spot fluctuation (from #13 to #14). Genuine Burma and CP teak wood demand maintains solid mid-page two standing.",
    recentMovement: [
      { date: "Oct 2", position: 14, changeText: "↓ 1 position", type: "down" },
      { date: "Sep 28", position: 13, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 15 },
        { date: "Sep 12", position: 14 },
        { date: "Sep 19", position: 13 },
        { date: "Sep 26", position: 13 },
        { date: "Oct 02", position: 14 },
      ],
      "3M": [{ date: "Jul 15", position: 18 }, { date: "Oct 02", position: 14 }],
      "6M": [{ date: "May 01", position: 24 }, { date: "Oct 02", position: 14 }],
      "1Y": [{ date: "Nov 25", position: 33 }, { date: "Oct 26", position: 14 }],
    },
  },
  {
    id: "rnk-023",
    clientId: "wexley",
    keyword: "sofa fabric replacement bangalore",
    currentPosition: 5,
    previousPosition: 5,
    bestPosition: 4,
    change: 0,
    movementType: "no_change",
    alert: null,
    rankingUrl: "/services/reupholstery",
    targetUrl: "/services/reupholstery",
    targetStatus: "mapped",
    cluster: "Custom Sofas",
    intent: "navigational",
    lastCheckedAt: "Older",
    lastCheckedCategory: "older",
    movementInsight:
      "Held steady at #5 in the Top 10. Local service demand for doorstep reupholstery provides strong organic conversion.",
    recentMovement: [
      { date: "Sep 25", position: 5, changeText: "No change", type: "same" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 6 },
        { date: "Sep 12", position: 5 },
        { date: "Sep 19", position: 5 },
        { date: "Sep 25", position: 5 },
      ],
      "3M": [{ date: "Jul 15", position: 8 }, { date: "Sep 25", position: 5 }],
      "6M": [{ date: "May 01", position: 12 }, { date: "Sep 25", position: 5 }],
      "1Y": [{ date: "Nov 25", position: 19 }, { date: "Sep 25", position: 5 }],
    },
  },
  {
    id: "rnk-024",
    clientId: "wexley",
    keyword: "foldable sofa bed online",
    currentPosition: 24,
    previousPosition: 28,
    bestPosition: 21,
    change: 4,
    movementType: "improved",
    alert: null,
    rankingUrl: "/collections/sofa-bed",
    targetUrl: "/collections/sofa-bed/foldable",
    targetStatus: "conflict",
    cluster: "Sofa Beds",
    intent: "transactional",
    lastCheckedAt: "Yesterday",
    lastCheckedCategory: "yesterday",
    movementInsight:
      "Improved 4 positions (from #28 to #24). URL conflict remains active as the query ranks for generic collection instead of dedicated folding tag.",
    recentMovement: [
      { date: "Oct 4", position: 24, changeText: "↑ 4 positions", type: "up" },
    ],
    rankingHistory: {
      "30D": [
        { date: "Sep 05", position: 33 },
        { date: "Sep 19", position: 29 },
        { date: "Oct 04", position: 24 },
      ],
      "3M": [{ date: "Jul 15", position: 41 }, { date: "Oct 04", position: 24 }],
      "6M": [{ date: "May 01", position: 52 }, { date: "Oct 04", position: 24 }],
      "1Y": [{ date: "Nov 25", position: 63 }, { date: "Oct 26", position: 24 }],
    },
  },
  {
    id: "rnk-025",
    clientId: "wexley",
    keyword: "bunk bed with desk underneath bangalore",
    currentPosition: null,
    previousPosition: null,
    bestPosition: null,
    change: null,
    movementType: "not_ranking",
    alert: null,
    rankingUrl: null,
    targetUrl: null,
    targetStatus: "unmapped",
    cluster: "Beds",
    intent: "commercial",
    lastCheckedAt: "Older",
    lastCheckedCategory: "older",
    movementInsight:
      "Not currently ranking within the tracked Top 100 SERP scope. Newly discovered topic awaiting product category launch.",
    recentMovement: [],
    rankingHistory: {
      "30D": [],
      "3M": [],
      "6M": [],
      "1Y": [],
    },
  },
];

// Helper formatting functions
export function formatPosition(position: number | null, movementType?: RankingStatus): string {
  if (position === null || position === undefined) {
    if (movementType === "dropped_out") return "Dropped Out";
    return "Not Ranking";
  }
  return `#${position}`;
}

export function formatMovementChange(
  current: number | null,
  previous: number | null,
  movementType: RankingStatus
): {
  label: string;
  type: "up" | "down" | "same" | "new" | "dropped";
  badgeVariant: "success" | "danger" | "info" | "warning" | "neutral";
} {
  if (movementType === "new" || previous === null && current !== null) {
    return { label: "New", type: "new", badgeVariant: "info" };
  }
  if (movementType === "dropped_out" || current === null && previous !== null) {
    return { label: "Dropped Out", type: "dropped", badgeVariant: "warning" };
  }
  if (current === null && previous === null) {
    return { label: "—", type: "same", badgeVariant: "neutral" };
  }

  // SEO Ranking rule: lower numeric position is better!
  // E.g. previous 14, current 8 -> 14 - 8 = +6 improved!
  const delta = (previous ?? 0) - (current ?? 0);

  if (delta > 0) {
    return { label: `↑ ${delta}`, type: "up", badgeVariant: "success" };
  }
  if (delta < 0) {
    return { label: `↓ ${Math.abs(delta)}`, type: "down", badgeVariant: "danger" };
  }
  return { label: "—", type: "same", badgeVariant: "neutral" };
}
