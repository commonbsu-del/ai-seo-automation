export type CompetitorType =
  | 'Direct Competitor'
  | 'Marketplace'
  | 'Brand'
  | 'Local Competitor'
  | 'Other';

export type CompetitorStatus = 'Active' | 'Paused' | 'Archived';

export interface CompetitorItem {
  id: string;
  name: string;
  domain: string;
  type: CompetitorType;
  status: CompetitorStatus;
  rankingKeywords: number;
  top3: number;
  top10: number;
  keywordGaps: number;
  recentChanges: number;
  recentChangesDescription: string;
  recentChangesType: 'changes' | 'no_major' | 'gain' | 'loss' | 'sitemap_signal';
  lastCheckedAt: string;
  createdAt: string;
  notes?: string;
}

export interface CompetitorKeywordItem {
  id: string;
  keyword: string;
  volume: number | null;
  difficulty: number | null;
  competitorRank: number;
  previousRank: number | null;
  change: number | null; // e.g. +3, -2, null
  competitorUrl: string;
  intent: 'Commercial' | 'Informational' | 'Transactional' | 'Navigational';
  lastCheckedAt: string;
}

export type GapOpportunity = 'High' | 'Medium' | 'Low';

export interface KeywordGapItem {
  id: string;
  keyword: string;
  volume: number | null;
  difficulty: number | null;
  competitorRank: number;
  wexleyRank: number | null; // null = Not Ranking
  competitorUrl: string;
  wexleyUrl: string | null;
  opportunity: GapOpportunity;
  opportunityReason: string;
}

export type RankingMovementType =
  | 'Gain'
  | 'Loss'
  | 'Entered Top 10'
  | 'Left Top 10'
  | 'New Ranking'
  | 'Dropped Out'
  | 'No Change';

export interface RankingChangeItem {
  id: string;
  keyword: string;
  previousRank: number | null;
  currentRank: number | null;
  change: number | null;
  movementType: RankingMovementType;
  url: string;
  detectedAt: string;
}

export type WebsiteChangeEvidenceType =
  | 'confirmed_new'
  | 'confirmed_updated'
  | 'sitemap_signal'
  | 'baseline'
  | 'unknown';

export type WebsiteUrlType = 'Product' | 'Collection' | 'Page' | 'Blog' | 'Other';

export interface WebsiteChangeItem {
  id: string;
  url: string;
  urlType: WebsiteUrlType;
  evidenceType: WebsiteChangeEvidenceType;
  firstSeenAt?: string;
  detectedAt: string;
  lastmod?: string;
  previousLastmod?: string;
  changeDescription: string;
  status: 'Live' | 'Indexed' | 'Under Review';
}

export interface CompetitorDetailData {
  competitor: CompetitorItem;
  topThreats: {
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    keyword: string;
    competitorRank: number;
    wexleyRank: number | null;
    gapPositions: number;
    volume: number;
    url: string;
  }[];
  recentSignals: {
    type: 'Ranking Gain' | 'Ranking Loss' | 'Website Signal' | 'New Gap';
    title: string;
    detail: string;
    date: string;
  }[];
  keywords: CompetitorKeywordItem[];
  keywordGaps: KeywordGapItem[];
  rankingChanges: RankingChangeItem[];
  rankingTrendHistory: {
    date: string;
    gains: number;
    losses: number;
    top10Count: number;
  }[];
  websiteChanges: WebsiteChangeItem[];
  baselineBreakdown: {
    total: number;
    baselineDate: string;
    categories: {
      category: WebsiteUrlType;
      count: number;
    }[];
  };
}

// 1. Overall Competitor List Mock Data (9 realistic competitors)
export const MOCK_COMPETITORS: CompetitorItem[] = [
  {
    id: 'estre',
    name: 'Estre',
    domain: 'estre.in',
    type: 'Direct Competitor',
    status: 'Active',
    rankingKeywords: 74,
    top3: 31,
    top10: 40,
    keywordGaps: 8,
    recentChanges: 3,
    recentChangesDescription: '3 changes',
    recentChangesType: 'changes',
    lastCheckedAt: 'Today, 10:45 AM',
    createdAt: '2026-08-15',
  },
  {
    id: 'urban-ladder',
    name: 'Urban Ladder',
    domain: 'urbanladder.com',
    type: 'Marketplace',
    status: 'Active',
    rankingKeywords: 312,
    top3: 88,
    top10: 164,
    keywordGaps: 24,
    recentChanges: 5,
    recentChangesDescription: '2 ranking losses',
    recentChangesType: 'loss',
    lastCheckedAt: 'Today, 09:15 AM',
    createdAt: '2026-08-10',
  },
  {
    id: 'wakefit',
    name: 'Wakefit',
    domain: 'wakefit.co',
    type: 'Brand',
    status: 'Active',
    rankingKeywords: 248,
    top3: 64,
    top10: 132,
    keywordGaps: 16,
    recentChanges: 2,
    recentChangesDescription: '1 ranking gain',
    recentChangesType: 'gain',
    lastCheckedAt: 'Yesterday, 4:20 PM',
    createdAt: '2026-08-12',
  },
  {
    id: 'woodenstreet',
    name: 'WoodenStreet',
    domain: 'woodenstreet.com',
    type: 'Brand',
    status: 'Active',
    rankingKeywords: 195,
    top3: 42,
    top10: 98,
    keywordGaps: 12,
    recentChanges: 4,
    recentChangesDescription: 'Sitemap signal detected',
    recentChangesType: 'sitemap_signal',
    lastCheckedAt: 'Yesterday, 2:10 PM',
    createdAt: '2026-08-18',
  },
  {
    id: 'durian',
    name: 'Durian',
    domain: 'durian.in',
    type: 'Direct Competitor',
    status: 'Active',
    rankingKeywords: 86,
    top3: 19,
    top10: 48,
    keywordGaps: 6,
    recentChanges: 0,
    recentChangesDescription: 'No major changes',
    recentChangesType: 'no_major',
    lastCheckedAt: '2 days ago',
    createdAt: '2026-08-20',
  },
  {
    id: 'royaloak',
    name: 'Royaloak',
    domain: 'royaloakindia.com',
    type: 'Brand',
    status: 'Active',
    rankingKeywords: 142,
    top3: 28,
    top10: 71,
    keywordGaps: 9,
    recentChanges: 2,
    recentChangesDescription: '2 ranking gains',
    recentChangesType: 'gain',
    lastCheckedAt: '2 days ago',
    createdAt: '2026-08-22',
  },
  {
    id: 'furnishka',
    name: 'Furnishka',
    domain: 'furnishka.com',
    type: 'Local Competitor',
    status: 'Active',
    rankingKeywords: 52,
    top3: 14,
    top10: 29,
    keywordGaps: 5,
    recentChanges: 1,
    recentChangesDescription: '1 ranking gain',
    recentChangesType: 'gain',
    lastCheckedAt: '3 days ago',
    createdAt: '2026-08-25',
  },
  {
    id: 'damro',
    name: 'Damro',
    domain: 'damroindia.com',
    type: 'Brand',
    status: 'Paused',
    rankingKeywords: 63,
    top3: 11,
    top10: 34,
    keywordGaps: 4,
    recentChanges: 0,
    recentChangesDescription: 'No major changes',
    recentChangesType: 'no_major',
    lastCheckedAt: '5 days ago',
    createdAt: '2026-08-28',
  },
  {
    id: 'furlenco',
    name: 'Furlenco',
    domain: 'furlenco.com',
    type: 'Direct Competitor',
    status: 'Active',
    rankingKeywords: 118,
    top3: 24,
    top10: 59,
    keywordGaps: 7,
    recentChanges: 3,
    recentChangesDescription: '3 changes',
    recentChangesType: 'changes',
    lastCheckedAt: 'Yesterday, 6:00 PM',
    createdAt: '2026-09-01',
  },
];

// Summary KPIs for Overview page
export const WEXLEY_COMPETITORS_KPIS = {
  totalCompetitors: 9,
  totalKeywordGaps: 14,
  importantChanges: 2,
  rankingThreats: 3,
};

// 2. Comprehensive Detail Data for Estre (Primary detail competitor)
export const ESTRE_COMPETITOR_DETAIL: CompetitorDetailData = {
  competitor: MOCK_COMPETITORS[0],
  topThreats: [
    {
      severity: 'HIGH',
      keyword: 'luxury sofa bangalore',
      competitorRank: 4,
      wexleyRank: 15,
      gapPositions: 11,
      volume: 4400,
      url: '/collections/luxury-sofas-bangalore',
    },
    {
      severity: 'HIGH',
      keyword: 'luxury sectional sofa bangalore',
      competitorRank: 5,
      wexleyRank: null, // Not Ranking
      gapPositions: 95,
      volume: 1900,
      url: '/collections/luxury-sectional-sofas',
    },
    {
      severity: 'MEDIUM',
      keyword: 'custom sofa bangalore',
      competitorRank: 8,
      wexleyRank: 18,
      gapPositions: 10,
      volume: 1200,
      url: '/pages/custom-sofas-bespoke',
    },
    {
      severity: 'MEDIUM',
      keyword: 'designer 3 seater sofa',
      competitorRank: 6,
      wexleyRank: 22,
      gapPositions: 16,
      volume: 2400,
      url: '/collections/designer-3-seater-sofas',
    },
  ],
  recentSignals: [
    {
      type: 'Ranking Gain',
      title: 'luxury sectional sofa bangalore',
      detail: '#12 → #7 (Entered Top 10)',
      date: 'Today, 08:30 AM',
    },
    {
      type: 'Ranking Gain',
      title: 'luxury sofa bangalore',
      detail: '#7 → #4 (Gained 3 positions)',
      date: 'Yesterday',
    },
    {
      type: 'Website Signal',
      title: '/collections/luxury-sofas-bangalore',
      detail: 'Sitemap lastmod changed (Updated content observed)',
      date: '5 Oct 2026',
    },
    {
      type: 'New Gap',
      title: 'modular curved sofa',
      detail: 'Estre ranked #9, Wexley unranked',
      date: '4 Oct 2026',
    },
  ],
  keywords: [
    {
      id: 'ek-1',
      keyword: 'luxury sofa bangalore',
      volume: 4400,
      difficulty: 24,
      competitorRank: 4,
      previousRank: 7,
      change: 3,
      competitorUrl: '/collections/luxury-sofas-bangalore',
      intent: 'Commercial',
      lastCheckedAt: 'Today',
    },
    {
      id: 'ek-2',
      keyword: 'luxury sectional sofa bangalore',
      volume: 1900,
      difficulty: 21,
      competitorRank: 5,
      previousRank: 12,
      change: 7,
      competitorUrl: '/collections/luxury-sectional-sofas',
      intent: 'Commercial',
      lastCheckedAt: 'Today',
    },
    {
      id: 'ek-3',
      keyword: 'designer 3 seater sofa',
      volume: 2400,
      difficulty: 28,
      competitorRank: 6,
      previousRank: 6,
      change: 0,
      competitorUrl: '/collections/designer-3-seater-sofas',
      intent: 'Commercial',
      lastCheckedAt: 'Today',
    },
    {
      id: 'ek-4',
      keyword: 'custom sofa bangalore',
      volume: 1200,
      difficulty: 19,
      competitorRank: 8,
      previousRank: 11,
      change: 3,
      competitorUrl: '/pages/custom-sofas-bespoke',
      intent: 'Commercial',
      lastCheckedAt: 'Yesterday',
    },
    {
      id: 'ek-5',
      keyword: 'modular curved sofa',
      volume: 1600,
      difficulty: 26,
      competitorRank: 9,
      previousRank: 15,
      change: 6,
      competitorUrl: '/collections/modular-curved-sofas',
      intent: 'Commercial',
      lastCheckedAt: 'Yesterday',
    },
    {
      id: 'ek-6',
      keyword: 'premium fabric sofa set',
      volume: 2900,
      difficulty: 32,
      competitorRank: 12,
      previousRank: 9,
      change: -3,
      competitorUrl: '/collections/premium-fabric-sofas',
      intent: 'Transactional',
      lastCheckedAt: 'Yesterday',
    },
    {
      id: 'ek-7',
      keyword: 'wooden frame sofa bangalore',
      volume: 950,
      difficulty: 18,
      competitorRank: 14,
      previousRank: 13,
      change: -1,
      competitorUrl: '/collections/teak-wood-sofa-designs',
      intent: 'Commercial',
      lastCheckedAt: '2 days ago',
    },
    {
      id: 'ek-8',
      keyword: 'modern minimalist sofa',
      volume: 3800,
      difficulty: 35,
      competitorRank: 17,
      previousRank: 22,
      change: 5,
      competitorUrl: '/collections/modern-minimalist-living',
      intent: 'Commercial',
      lastCheckedAt: '2 days ago',
    },
    {
      id: 'ek-9',
      keyword: 'sofa maintenance and fabric care guide',
      volume: 850,
      difficulty: 12,
      competitorRank: 3,
      previousRank: 3,
      change: 0,
      competitorUrl: '/blog/how-to-clean-maintain-luxury-fabric-sofas',
      intent: 'Informational',
      lastCheckedAt: '3 days ago',
    },
    {
      id: 'ek-10',
      keyword: 'buy luxury sofa online india',
      volume: 5200,
      difficulty: 44,
      competitorRank: 21,
      previousRank: 26,
      change: 5,
      competitorUrl: '/collections/luxury-sofas-india',
      intent: 'Transactional',
      lastCheckedAt: '3 days ago',
    },
    {
      id: 'ek-11',
      keyword: 'estre furniture showroom indiranagar',
      volume: 450,
      difficulty: 5,
      competitorRank: 1,
      previousRank: 1,
      change: 0,
      competitorUrl: '/pages/indiranagar-experience-centre',
      intent: 'Navigational',
      lastCheckedAt: 'Today',
    },
    {
      id: 'ek-12',
      keyword: 'velvet l shape sofa',
      volume: 1800,
      difficulty: 29,
      competitorRank: 8,
      previousRank: 14,
      change: 6,
      competitorUrl: '/collections/velvet-sectional-l-shape',
      intent: 'Commercial',
      lastCheckedAt: 'Yesterday',
    },
  ],
  keywordGaps: [
    {
      id: 'gap-1',
      keyword: 'luxury sectional sofa bangalore',
      volume: 1900,
      difficulty: 21,
      competitorRank: 5,
      wexleyRank: null, // Not Ranking
      competitorUrl: '/collections/luxury-sectional-sofas',
      wexleyUrl: null,
      opportunity: 'High',
      opportunityReason: 'Competitor ranks #5 in Top 10 while Wexley does not rank.',
    },
    {
      id: 'gap-2',
      keyword: 'modular curved sofa',
      volume: 1600,
      difficulty: 26,
      competitorRank: 9,
      wexleyRank: null,
      competitorUrl: '/collections/modular-curved-sofas',
      wexleyUrl: null,
      opportunity: 'High',
      opportunityReason: 'Estre captured Top 10 position with dedicated collection page; Wexley has no matching indexable URL.',
    },
    {
      id: 'gap-3',
      keyword: 'luxury sofa bangalore',
      volume: 4400,
      difficulty: 24,
      competitorRank: 4,
      wexleyRank: 15,
      competitorUrl: '/collections/luxury-sofas-bangalore',
      wexleyUrl: '/collections/luxury-sofa-bangalore',
      opportunity: 'High',
      opportunityReason: 'Competitor sits at #4 on page 1; Wexley is stranded on page 2 at #15.',
    },
    {
      id: 'gap-4',
      keyword: 'custom sofa bangalore',
      volume: 1200,
      difficulty: 19,
      competitorRank: 8,
      wexleyRank: 18,
      competitorUrl: '/pages/custom-sofas-bespoke',
      wexleyUrl: '/products/custom-sofa-builder',
      opportunity: 'Medium',
      opportunityReason: 'Competitor ranks Top 10 with dedicated bespoke landing page; Wexley ranks #18.',
    },
    {
      id: 'gap-5',
      keyword: 'designer 3 seater sofa',
      volume: 2400,
      difficulty: 28,
      competitorRank: 6,
      wexleyRank: 22,
      competitorUrl: '/collections/designer-3-seater-sofas',
      wexleyUrl: '/collections/3-seater-sofas',
      opportunity: 'Medium',
      opportunityReason: 'Estre ranks #6; Wexley ranks #22 on Page 3.',
    },
    {
      id: 'gap-6',
      keyword: 'velvet l shape sofa',
      volume: 1800,
      difficulty: 29,
      competitorRank: 8,
      wexleyRank: 31,
      competitorUrl: '/collections/velvet-sectional-l-shape',
      wexleyUrl: '/products/velvet-l-shape-sofa',
      opportunity: 'Medium',
      opportunityReason: 'Competitor ranks Top 10 (#8); Wexley is on Page 4 (#31).',
    },
    {
      id: 'gap-7',
      keyword: 'sofa maintenance and fabric care guide',
      volume: 850,
      difficulty: 12,
      competitorRank: 3,
      wexleyRank: null,
      competitorUrl: '/blog/how-to-clean-maintain-luxury-fabric-sofas',
      wexleyUrl: null,
      opportunity: 'Low',
      opportunityReason: 'Informational keyword where competitor owns Top 3 snippet; easy blog target for Wexley.',
    },
    {
      id: 'gap-8',
      keyword: 'wooden frame sofa bangalore',
      volume: 950,
      difficulty: 18,
      competitorRank: 14,
      wexleyRank: 44,
      competitorUrl: '/collections/teak-wood-sofa-designs',
      wexleyUrl: '/collections/wooden-sofas',
      opportunity: 'Low',
      opportunityReason: 'Competitor ranks #14; Wexley ranks #44 with significant ranking deficit.',
    },
  ],
  rankingChanges: [
    {
      id: 'rc-1',
      keyword: 'luxury sectional sofa bangalore',
      previousRank: 12,
      currentRank: 5,
      change: 7,
      movementType: 'Entered Top 10',
      url: '/collections/luxury-sectional-sofas',
      detectedAt: 'Today',
    },
    {
      id: 'rc-2',
      keyword: 'luxury sofa bangalore',
      previousRank: 7,
      currentRank: 4,
      change: 3,
      movementType: 'Gain',
      url: '/collections/luxury-sofas-bangalore',
      detectedAt: 'Today',
    },
    {
      id: 'rc-3',
      keyword: 'modular curved sofa',
      previousRank: 15,
      currentRank: 9,
      change: 6,
      movementType: 'Entered Top 10',
      url: '/collections/modular-curved-sofas',
      detectedAt: 'Yesterday',
    },
    {
      id: 'rc-4',
      keyword: 'premium fabric sofa set',
      previousRank: 9,
      currentRank: 12,
      change: -3,
      movementType: 'Left Top 10',
      url: '/collections/premium-fabric-sofas',
      detectedAt: 'Yesterday',
    },
    {
      id: 'rc-5',
      keyword: 'modern minimalist sofa',
      previousRank: 22,
      currentRank: 17,
      change: 5,
      movementType: 'Gain',
      url: '/collections/modern-minimalist-living',
      detectedAt: '2 days ago',
    },
    {
      id: 'rc-6',
      keyword: 'italian leather recliner sofa',
      previousRank: null,
      currentRank: 19,
      change: null,
      movementType: 'New Ranking',
      url: '/products/roma-leather-recliner',
      detectedAt: '3 days ago',
    },
    {
      id: 'rc-7',
      keyword: 'budget sofa set bangalore',
      previousRank: 48,
      currentRank: null,
      change: null,
      movementType: 'Dropped Out',
      url: '/collections/clearance-living-room',
      detectedAt: '4 days ago',
    },
  ],
  rankingTrendHistory: [
    { date: '29 Sep', gains: 4, losses: 1, top10Count: 36 },
    { date: '30 Sep', gains: 2, losses: 3, top10Count: 36 },
    { date: '01 Oct', gains: 5, losses: 2, top10Count: 37 },
    { date: '02 Oct', gains: 3, losses: 1, top10Count: 38 },
    { date: '03 Oct', gains: 2, losses: 4, top10Count: 37 },
    { date: '04 Oct', gains: 6, losses: 1, top10Count: 39 },
    { date: '05 Oct', gains: 4, losses: 1, top10Count: 40 },
  ],
  websiteChanges: [
    // 1. Confirmed New (Detected AFTER baseline inventory established on 3 Oct 2026)
    {
      id: 'wc-new-1',
      url: '/products/milano-curved-three-seater',
      urlType: 'Product',
      evidenceType: 'confirmed_new',
      firstSeenAt: '5 Oct 2026',
      detectedAt: '5 Oct 2026, 09:15 AM',
      lastmod: '2026-10-05',
      changeDescription: 'New product URL crawled and indexed after baseline audit.',
      status: 'Indexed',
    },
    {
      id: 'wc-new-2',
      url: '/pages/whitefield-experience-centre',
      urlType: 'Page',
      evidenceType: 'confirmed_new',
      firstSeenAt: '4 Oct 2026',
      detectedAt: '4 Oct 2026, 02:40 PM',
      lastmod: '2026-10-04',
      changeDescription: 'New location page published and detected in post-baseline crawl.',
      status: 'Live',
    },

    // 2. Confirmed Updated (Monitored URLs where monitor observed a content/schema modification)
    {
      id: 'wc-upd-1',
      url: '/collections/luxury-sofas-bangalore',
      urlType: 'Collection',
      evidenceType: 'confirmed_updated',
      firstSeenAt: '3 Oct 2026',
      detectedAt: '5 Oct 2026, 08:30 AM',
      lastmod: '2026-10-05',
      previousLastmod: '2026-10-02',
      changeDescription: 'Monitor confirmed title tag, H1 and hero copy update.',
      status: 'Live',
    },
    {
      id: 'wc-upd-2',
      url: '/collections/luxury-sectional-sofas',
      urlType: 'Collection',
      evidenceType: 'confirmed_updated',
      firstSeenAt: '3 Oct 2026',
      detectedAt: '4 Oct 2026, 11:20 AM',
      lastmod: '2026-10-04',
      previousLastmod: '2026-09-28',
      changeDescription: 'Added FAQ structured data schema and 6 new product cards.',
      status: 'Live',
    },

    // 3. Sitemap Modification Signals (Sitemap lastmod changed, but original launch date NOT confirmed)
    {
      id: 'wc-sig-1',
      url: '/collections/beds-bangalore',
      urlType: 'Collection',
      evidenceType: 'sitemap_signal',
      detectedAt: '3 Oct 2026, 07:15 PM',
      lastmod: '2026-10-03',
      previousLastmod: '2026-08-14',
      changeDescription: 'Sitemap lastmod timestamp updated in XML index. Content diff unconfirmed.',
      status: 'Indexed',
    },
    {
      id: 'wc-sig-2',
      url: '/blog/top-living-room-trends-2026',
      urlType: 'Blog',
      evidenceType: 'sitemap_signal',
      detectedAt: '4 Oct 2026, 05:50 PM',
      lastmod: '2026-10-04',
      previousLastmod: '2026-07-20',
      changeDescription: 'Sitemap lastmod timestamp refreshed. May indicate editorial touch-up.',
      status: 'Indexed',
    },

    // 4. Baseline Inventory sample URLs (Existed during initial monitoring setup)
    {
      id: 'wc-base-1',
      url: '/collections/teak-wood-sofa-designs',
      urlType: 'Collection',
      evidenceType: 'baseline',
      firstSeenAt: '3 Oct 2026',
      detectedAt: '3 Oct 2026 (Initial Baseline)',
      lastmod: '2026-09-15',
      changeDescription: 'Inventoried during baseline setup. Not a newly launched URL.',
      status: 'Live',
    },
    {
      id: 'wc-base-2',
      url: '/products/venice-fabric-recliner-armchair',
      urlType: 'Product',
      evidenceType: 'baseline',
      firstSeenAt: '3 Oct 2026',
      detectedAt: '3 Oct 2026 (Initial Baseline)',
      lastmod: '2026-09-10',
      changeDescription: 'Inventoried during baseline setup. Not a newly launched URL.',
      status: 'Live',
    },
    {
      id: 'wc-base-3',
      url: '/pages/custom-sofas-bespoke',
      urlType: 'Page',
      evidenceType: 'baseline',
      firstSeenAt: '3 Oct 2026',
      detectedAt: '3 Oct 2026 (Initial Baseline)',
      lastmod: '2026-08-30',
      changeDescription: 'Inventoried during baseline setup. Not a newly launched URL.',
      status: 'Live',
    },
  ],
  baselineBreakdown: {
    total: 126,
    baselineDate: '3 Oct 2026',
    categories: [
      { category: 'Product', count: 42 },
      { category: 'Collection', count: 24 },
      { category: 'Page', count: 31 },
      { category: 'Blog', count: 18 },
      { category: 'Other', count: 11 },
    ],
  },
};
