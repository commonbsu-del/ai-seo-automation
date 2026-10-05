export type ClientRole =
  | "Agency Admin"
  | "Agency Manager"
  | "Client Admin"
  | "Client User"
  | "Viewer";

export interface RoleDefinition {
  role: ClientRole;
  title: string;
  description: string;
  badgeVariant: "default" | "neutral" | "success" | "warning" | "danger" | "info";
}

export const ROLE_DEFINITIONS: Record<ClientRole, RoleDefinition> = {
  "Agency Admin": {
    role: "Agency Admin",
    title: "Agency Admin",
    description: "Full agency-level access across all authorized client workspaces.",
    badgeVariant: "default",
  },
  "Agency Manager": {
    role: "Agency Manager",
    title: "Agency Manager",
    description: "Can manage authorized client workspaces, settings, and team assignments.",
    badgeVariant: "info",
  },
  "Client Admin": {
    role: "Client Admin",
    title: "Client Admin",
    description: "Can manage users, integrations, and settings for their own client workspace.",
    badgeVariant: "success",
  },
  "Client User": {
    role: "Client User",
    title: "Client User",
    description: "Standard access to view and manage their client's SEO data and reports.",
    badgeVariant: "neutral",
  },
  Viewer: {
    role: "Viewer",
    title: "Viewer",
    description: "Read-only access to rankings, reports, and search performance metrics.",
    badgeVariant: "neutral",
  },
};

export type ClientStatus = "Active" | "Setup Required" | "Paused";

export type IntegrationStatus =
  | "Connected"
  | "Not Connected"
  | "Connecting"
  | "Error"
  | "Action Required";

export interface ClientIntegration {
  id: string;
  provider: "gsc" | "ga4" | "shopify";
  name: string;
  description: string;
  status: IntegrationStatus;
  account?: string;
  property?: string;
  propertyId?: string;
  storeDomain?: string;
  lastSync?: string;
  errorMessage?: string;
}

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  role: ClientRole;
  status: "Active" | "Pending Invitation" | "Inactive";
  lastActive?: string;
  avatarInitials?: string;
}

export interface ClientWorkspace {
  id: string; // URL-safe slug e.g. "wexley"
  name: string;
  domain: string;
  websiteUrl: string;
  industry: string;
  status: ClientStatus;
  currentUserRole: ClientRole;
  country: string;
  timezone: string;
  primaryMarket: string;
  primaryLocation: string;
  language: string;
  businessType: string;
  priorityCategories: string[];
  rankTrackingFrequency: "Daily" | "Weekly";
  reportFrequency: "Weekly" | "Monthly";
  integrationsCount: { connected: number; total: number };
  users: ClientUser[];
  integrations: ClientIntegration[];
  createdAt: string;
}

export interface PlatformService {
  name: string;
  provider: string;
  description: string;
  managedBy: "BrandSure";
  status: "Active" | "Operational";
}

export const PLATFORM_SERVICES: PlatformService[] = [
  {
    name: "DataForSEO Live Engine",
    provider: "DataForSEO",
    description: "Multi-datacenter SERP scraper and keyword volume intelligence provider.",
    managedBy: "BrandSure",
    status: "Operational",
  },
  {
    name: "AI Content & Opportunity Engine",
    provider: "Google Gemini 2.5 / OpenAI",
    description: "Underlying LLM pipeline power for semantic clusters, schema generation, and briefs.",
    managedBy: "BrandSure",
    status: "Operational",
  },
  {
    name: "Automated Workflow Orchestrator",
    provider: "n8n Cloud Infrastructure",
    description: "Scheduled daily rank polling, weekly diff summaries, and anomaly alert workers.",
    managedBy: "BrandSure",
    status: "Operational",
  },
];

export const MOCK_CLIENT_WORKSPACES: ClientWorkspace[] = [
  {
    id: "wexley",
    name: "Wexley",
    domain: "wexley.in",
    websiteUrl: "https://wexley.in",
    industry: "Furniture",
    status: "Active",
    currentUserRole: "Agency Admin",
    country: "India",
    timezone: "Asia/Kolkata",
    primaryMarket: "India",
    primaryLocation: "Bangalore",
    language: "English",
    businessType: "Ecommerce",
    priorityCategories: ["Sofas", "Sofa Beds", "Recliners", "Beds", "Dining Tables"],
    rankTrackingFrequency: "Daily",
    reportFrequency: "Weekly",
    integrationsCount: { connected: 3, total: 3 },
    createdAt: "Jan 12, 2026",
    users: [
      {
        id: "usr-1",
        name: "Akhil",
        email: "akhil@brandsure.example",
        role: "Agency Admin",
        status: "Active",
        lastActive: "Today",
        avatarInitials: "A",
      },
      {
        id: "usr-2",
        name: "John",
        email: "john@wexley.example",
        role: "Client Admin",
        status: "Active",
        lastActive: "Yesterday",
        avatarInitials: "J",
      },
      {
        id: "usr-3",
        name: "SEO Team",
        email: "seo@wexley.example",
        role: "Viewer",
        status: "Pending Invitation",
        lastActive: "—",
        avatarInitials: "S",
      },
    ],
    integrations: [
      {
        id: "gsc-1",
        provider: "gsc",
        name: "Google Search Console",
        description: "Monitor organic search performance, impressions, CTR, and keyword rankings.",
        status: "Connected",
        account: "marketing@wexley.example",
        property: "sc-domain:wexley.in",
        lastSync: "20 minutes ago",
      },
      {
        id: "ga4-1",
        provider: "ga4",
        name: "Google Analytics 4",
        description: "Track conversions, landing page sessions, user engagement, and bounce rates.",
        status: "Connected",
        account: "marketing@wexley.example",
        property: "Wexley Website - GA4",
        propertyId: "123456789",
        lastSync: "15 minutes ago",
      },
      {
        id: "shopify-1",
        provider: "shopify",
        name: "Shopify Store",
        description: "Sync product catalog, collection handles, canonical tags, and stock inventory.",
        status: "Connected",
        storeDomain: "wexley.myshopify.com",
        lastSync: "1 hour ago",
      },
    ],
  },
  {
    id: "ravencraft",
    name: "Ravencraft",
    domain: "ravencraft.example",
    websiteUrl: "https://ravencraft.example",
    industry: "Furniture",
    status: "Active",
    currentUserRole: "Agency Admin",
    country: "India",
    timezone: "Asia/Kolkata",
    primaryMarket: "India",
    primaryLocation: "Mumbai",
    language: "English",
    businessType: "Ecommerce",
    priorityCategories: ["Luxury Armchairs", "Coffee Tables", "Accent Stools", "Wardrobes"],
    rankTrackingFrequency: "Daily",
    reportFrequency: "Weekly",
    integrationsCount: { connected: 3, total: 3 },
    createdAt: "Feb 03, 2026",
    users: [
      {
        id: "usr-1",
        name: "Akhil",
        email: "akhil@brandsure.example",
        role: "Agency Admin",
        status: "Active",
        lastActive: "Today",
        avatarInitials: "A",
      },
      {
        id: "usr-4",
        name: "Sarah",
        email: "sarah@ravencraft.example",
        role: "Client Admin",
        status: "Active",
        lastActive: "2 days ago",
        avatarInitials: "S",
      },
    ],
    integrations: [
      {
        id: "gsc-2",
        provider: "gsc",
        name: "Google Search Console",
        description: "Monitor organic search performance, impressions, CTR, and keyword rankings.",
        status: "Connected",
        account: "admin@ravencraft.example",
        property: "sc-domain:ravencraft.example",
        lastSync: "45 minutes ago",
      },
      {
        id: "ga4-2",
        provider: "ga4",
        name: "Google Analytics 4",
        description: "Track conversions, landing page sessions, user engagement, and bounce rates.",
        status: "Connected",
        account: "admin@ravencraft.example",
        property: "Ravencraft GA4 Property",
        propertyId: "987654321",
        lastSync: "30 minutes ago",
      },
      {
        id: "shopify-2",
        provider: "shopify",
        name: "Shopify Store",
        description: "Sync product catalog, collection handles, canonical tags, and stock inventory.",
        status: "Connected",
        storeDomain: "ravencraft.myshopify.com",
        lastSync: "2 hours ago",
      },
    ],
  },
  {
    id: "demo-client",
    name: "Demo Client",
    domain: "demo.example",
    websiteUrl: "https://demo.example",
    industry: "Ecommerce",
    status: "Setup Required",
    currentUserRole: "Viewer",
    country: "India",
    timezone: "Asia/Kolkata",
    primaryMarket: "India",
    primaryLocation: "Delhi NCR",
    language: "English",
    businessType: "Ecommerce",
    priorityCategories: ["General"],
    rankTrackingFrequency: "Weekly",
    reportFrequency: "Monthly",
    integrationsCount: { connected: 0, total: 3 },
    createdAt: "Mar 18, 2026",
    users: [
      {
        id: "usr-1",
        name: "Akhil",
        email: "akhil@brandsure.example",
        role: "Viewer",
        status: "Active",
        lastActive: "Today",
        avatarInitials: "A",
      },
    ],
    integrations: [
      {
        id: "gsc-3",
        provider: "gsc",
        name: "Google Search Console",
        description: "Monitor organic search performance, impressions, CTR, and keyword rankings.",
        status: "Not Connected",
      },
      {
        id: "ga4-3",
        provider: "ga4",
        name: "Google Analytics 4",
        description: "Track conversions, landing page sessions, user engagement, and bounce rates.",
        status: "Not Connected",
      },
      {
        id: "shopify-3",
        provider: "shopify",
        name: "Shopify Store",
        description: "Sync product catalog, collection handles, canonical tags, and stock inventory.",
        status: "Not Connected",
      },
    ],
  },
];

/**
 * Helper to fetch a client workspace by its slug ID (case-insensitive fallback)
 */
export function getClientById(id: string): ClientWorkspace {
  const normalized = id.toLowerCase().trim();
  const found = MOCK_CLIENT_WORKSPACES.find(
    (c) => c.id.toLowerCase() === normalized || c.name.toLowerCase() === normalized
  );

  if (found) return found;

  // Fallback template for any custom slug tested
  return {
    id: normalized,
    name: normalized.charAt(0).toUpperCase() + normalized.slice(1),
    domain: `${normalized}.in`,
    websiteUrl: `https://${normalized}.in`,
    industry: "Ecommerce",
    status: "Active",
    currentUserRole: "Agency Admin",
    country: "India",
    timezone: "Asia/Kolkata",
    primaryMarket: "India",
    primaryLocation: "Bangalore",
    language: "English",
    businessType: "Ecommerce",
    priorityCategories: ["General Category", "Featured Products"],
    rankTrackingFrequency: "Daily",
    reportFrequency: "Weekly",
    integrationsCount: { connected: 2, total: 3 },
    createdAt: "Today",
    users: [
      {
        id: "usr-1",
        name: "Akhil",
        email: "akhil@brandsure.example",
        role: "Agency Admin",
        status: "Active",
        lastActive: "Today",
        avatarInitials: "A",
      },
    ],
    integrations: [
      {
        id: `gsc-${normalized}`,
        provider: "gsc",
        name: "Google Search Console",
        description: "Monitor organic search performance, impressions, CTR, and keyword rankings.",
        status: "Connected",
        account: `marketing@${normalized}.example`,
        property: `sc-domain:${normalized}.in`,
        lastSync: "10 minutes ago",
      },
      {
        id: `ga4-${normalized}`,
        provider: "ga4",
        name: "Google Analytics 4",
        description: "Track conversions, landing page sessions, user engagement, and bounce rates.",
        status: "Connected",
        account: `marketing@${normalized}.example`,
        property: `${normalized} GA4 Property`,
        propertyId: "555123999",
        lastSync: "35 minutes ago",
      },
      {
        id: `shopify-${normalized}`,
        provider: "shopify",
        name: "Shopify Store",
        description: "Sync product catalog, collection handles, canonical tags, and stock inventory.",
        status: "Not Connected",
      },
    ],
  };
}
