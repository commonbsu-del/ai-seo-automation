export type IntegrationProvider = "gsc" | "ga4" | "shopify";

export type ConnectionState =
  | "Connected"
  | "Disconnected"
  | "Syncing"
  | "Error"
  | "Action Required";

export interface ClientDataSource {
  id: string;
  clientId: string;
  provider: IntegrationProvider;
  name: string;
  subtitle: string;
  status: ConnectionState;
  statusMessage?: string;
  account?: string;
  property?: string;
  propertyType?: "domain" | "url_prefix" | string;
  propertyId?: string;
  storeDomain?: string;
  productsCount?: number;
  lastSync?: string;
  lastSuccessfulSync?: string;
  connectedAt?: string;
}

export interface PlatformService {
  id: string;
  name: string;
  provider: string;
  status: "Operational" | "Degraded" | "Maintenance";
  managedBy: "BrandSure";
  usedFor: string[];
  description: string;
  uptime: string;
  latency: string;
  lastChecked: string;
}

export const PLATFORM_SERVICES: PlatformService[] = [
  {
    id: "dataforseo",
    name: "DataForSEO",
    provider: "DataForSEO Live SERP Engine",
    status: "Operational",
    managedBy: "BrandSure",
    usedFor: ["Keyword Research", "Rank Tracking", "SERP Data"],
    description: "Multi-datacenter Google search engine scraper and keyword search volume provider.",
    uptime: "99.98%",
    latency: "185ms",
    lastChecked: "2 minutes ago",
  },
  {
    id: "gemini",
    name: "Gemini",
    provider: "Google Gemini 2.5 Flash / Pro",
    status: "Operational",
    managedBy: "BrandSure",
    usedFor: ["Keyword Clustering", "Intent Classification", "AI Analysis"],
    description: "Semantic classification, SERP intent mapping, and automated SEO recommendations.",
    uptime: "99.95%",
    latency: "320ms",
    lastChecked: "1 minute ago",
  },
];

export const MOCK_CLIENT_DATA_SOURCES: Record<string, ClientDataSource[]> = {
  wexley: [
    {
      id: "wexley-gsc",
      clientId: "wexley",
      provider: "gsc",
      name: "Google Search Console",
      subtitle: "Search performance, queries and page visibility.",
      status: "Connected",
      account: "marketing@wexley.example",
      property: "https://wexley.in/",
      propertyType: "url_prefix",
      lastSync: "20 minutes ago",
      lastSuccessfulSync: "Today 10:30 AM",
      connectedAt: "12 Sep 2026",
    },
    {
      id: "wexley-ga4",
      clientId: "wexley",
      provider: "ga4",
      name: "Google Analytics",
      subtitle: "Website traffic, conversions and user engagement.",
      status: "Connected",
      account: "marketing@wexley.example",
      property: "Wexley Website — GA4",
      propertyId: "123456789",
      lastSync: "35 minutes ago",
      lastSuccessfulSync: "Today 10:15 AM",
      connectedAt: "14 Sep 2026",
    },
    {
      id: "wexley-shopify",
      clientId: "wexley",
      provider: "shopify",
      name: "Shopify",
      subtitle: "E-commerce product catalog, inventory and collection handles.",
      status: "Connected",
      storeDomain: "wexley.myshopify.com",
      productsCount: 46,
      lastSync: "12 minutes ago",
      lastSuccessfulSync: "Today 10:38 AM",
      connectedAt: "10 Sep 2026",
    },
  ],
  ravencraft: [
    {
      id: "ravencraft-gsc",
      clientId: "ravencraft",
      provider: "gsc",
      name: "Google Search Console",
      subtitle: "Search performance, queries and page visibility.",
      status: "Connected",
      account: "admin@ravencraft.example",
      property: "sc-domain:ravencraft.example",
      lastSync: "45 minutes ago",
      lastSuccessfulSync: "Today 09:45 AM",
      connectedAt: "03 Feb 2026",
    },
    {
      id: "ravencraft-ga4",
      clientId: "ravencraft",
      provider: "ga4",
      name: "Google Analytics",
      subtitle: "Website traffic, conversions and user engagement.",
      status: "Connected",
      account: "admin@ravencraft.example",
      property: "Ravencraft Store GA4",
      propertyId: "987654321",
      lastSync: "1 hour ago",
      lastSuccessfulSync: "Today 09:30 AM",
      connectedAt: "05 Feb 2026",
    },
    {
      id: "ravencraft-shopify",
      clientId: "ravencraft",
      provider: "shopify",
      name: "Shopify",
      subtitle: "E-commerce product catalog, inventory and collection handles.",
      status: "Action Required",
      statusMessage: "Shopify admin token requires reauthorization.",
      storeDomain: "ravencraft.myshopify.com",
      productsCount: 88,
      lastSync: "Yesterday 6:00 PM",
      lastSuccessfulSync: "Yesterday 6:00 PM",
      connectedAt: "01 Feb 2026",
    },
  ],
  "demo-client": [
    {
      id: "demo-gsc",
      clientId: "demo-client",
      provider: "gsc",
      name: "Google Search Console",
      subtitle: "Search performance, queries and page visibility.",
      status: "Disconnected",
    },
    {
      id: "demo-ga4",
      clientId: "demo-client",
      provider: "ga4",
      name: "Google Analytics",
      subtitle: "Website traffic, conversions and user engagement.",
      status: "Disconnected",
    },
    {
      id: "demo-shopify",
      clientId: "demo-client",
      provider: "shopify",
      name: "Shopify",
      subtitle: "E-commerce product catalog, inventory and collection handles.",
      status: "Disconnected",
    },
  ],
};

export function getClientDataSources(clientId: string): ClientDataSource[] {
  const normalized = clientId.toLowerCase().trim();
  if (MOCK_CLIENT_DATA_SOURCES[normalized]) {
    return MOCK_CLIENT_DATA_SOURCES[normalized];
  }

  // Fallback defaults for custom client slugs
  return [
    {
      id: `${normalized}-gsc`,
      clientId: normalized,
      provider: "gsc",
      name: "Google Search Console",
      subtitle: "Search performance, queries and page visibility.",
      status: "Connected",
      account: `marketing@${normalized}.example`,
      property: `sc-domain:${normalized}.in`,
      lastSync: "20 minutes ago",
      lastSuccessfulSync: "Today 10:30 AM",
      connectedAt: "12 Sep 2026",
    },
    {
      id: `${normalized}-ga4`,
      clientId: normalized,
      provider: "ga4",
      name: "Google Analytics",
      subtitle: "Website traffic, conversions and user engagement.",
      status: "Connected",
      account: `marketing@${normalized}.example`,
      property: `${normalized} Website — GA4`,
      propertyId: "123456789",
      lastSync: "35 minutes ago",
      lastSuccessfulSync: "Today 10:15 AM",
      connectedAt: "14 Sep 2026",
    },
    {
      id: `${normalized}-shopify`,
      clientId: normalized,
      provider: "shopify",
      name: "Shopify",
      subtitle: "E-commerce product catalog, inventory and collection handles.",
      status: "Connected",
      storeDomain: `${normalized}.myshopify.com`,
      productsCount: 46,
      lastSync: "12 minutes ago",
      lastSuccessfulSync: "Today 10:38 AM",
      connectedAt: "10 Sep 2026",
    },
  ];
}
