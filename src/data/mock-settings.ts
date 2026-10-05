export interface GeneralSettings {
  clientName: string;
  websiteUrl: string;
  timezone: string;
  language: string;
  dateFormat: string;
  currency: string;
}

export interface SEOSettings {
  primaryMarket: string;
  primaryLocations: string[];
  priorityCategories: string[];
  businessType: string;
  rankTrackingFrequency: "Daily" | "Weekly" | "Manual Only";
  reportFrequency: "Weekly" | "Monthly" | "Both" | "Manual Only";
}

export interface AlertDelivery {
  inApp: boolean;
  email: boolean;
}

export interface NotificationSettings {
  rankingAlerts: {
    top10Enter: AlertDelivery;
    top10Leave: AlertDelivery;
    significantDrop: AlertDelivery;
    newRankingKeyword: AlertDelivery;
  };
  productAlerts: {
    criticalIssue: AlertDelivery;
    auditComplete: AlertDelivery;
  };
  competitorAlerts: {
    websiteChanges: AlertDelivery;
    keywordGaps: AlertDelivery;
    rankingMovement: AlertDelivery;
  };
  taskAlerts: {
    assignedToMe: AlertDelivery;
    overdue: AlertDelivery;
    completed: AlertDelivery;
    approvalRequired: AlertDelivery;
  };
  reportAlerts: {
    weeklyReady: AlertDelivery;
    monthlyReady: AlertDelivery;
    generationFailed: AlertDelivery;
  };
}

export interface ClientProfileSettings {
  status: "Active" | "Setup Required" | "Paused" | "Deactivated";
  industry: string;
  country: string;
  website: string;
  createdAt: string;
  workspaceSetup: "Complete" | "In Progress" | "Pending Review";
}

export interface WorkspaceSettingsData {
  clientId: string;
  general: GeneralSettings;
  seo: SEOSettings;
  notifications: NotificationSettings;
  clientProfile: ClientProfileSettings;
}

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  rankingAlerts: {
    top10Enter: { inApp: true, email: true },
    top10Leave: { inApp: true, email: true },
    significantDrop: { inApp: true, email: true },
    newRankingKeyword: { inApp: true, email: false },
  },
  productAlerts: {
    criticalIssue: { inApp: true, email: true },
    auditComplete: { inApp: true, email: false },
  },
  competitorAlerts: {
    websiteChanges: { inApp: true, email: true },
    keywordGaps: { inApp: true, email: false },
    rankingMovement: { inApp: true, email: true },
  },
  taskAlerts: {
    assignedToMe: { inApp: true, email: true },
    overdue: { inApp: true, email: true },
    completed: { inApp: true, email: false },
    approvalRequired: { inApp: true, email: true },
  },
  reportAlerts: {
    weeklyReady: { inApp: true, email: true },
    monthlyReady: { inApp: true, email: true },
    generationFailed: { inApp: true, email: true },
  },
};

export const MOCK_SETTINGS_STORE: Record<string, WorkspaceSettingsData> = {
  wexley: {
    clientId: "wexley",
    general: {
      clientName: "Wexley",
      websiteUrl: "https://wexley.in",
      timezone: "Asia/Kolkata",
      language: "English",
      dateFormat: "DD/MM/YYYY",
      currency: "INR (₹)",
    },
    seo: {
      primaryMarket: "India",
      primaryLocations: ["Bangalore", "India"],
      priorityCategories: ["Sofas", "Sofa Beds", "L Shape Sofas", "Recliners", "Beds"],
      businessType: "D2C E-commerce",
      rankTrackingFrequency: "Daily",
      reportFrequency: "Weekly",
    },
    notifications: {
      ...DEFAULT_NOTIFICATIONS,
    },
    clientProfile: {
      status: "Active",
      industry: "Furniture",
      country: "India",
      website: "wexley.in",
      createdAt: "12 Sep 2026",
      workspaceSetup: "Complete",
    },
  },
  ravencraft: {
    clientId: "ravencraft",
    general: {
      clientName: "Ravencraft",
      websiteUrl: "https://ravencraft.example",
      timezone: "Asia/Kolkata",
      language: "English",
      dateFormat: "DD/MM/YYYY",
      currency: "INR (₹)",
    },
    seo: {
      primaryMarket: "India",
      primaryLocations: ["Mumbai", "Delhi NCR", "India"],
      priorityCategories: ["Luxury Armchairs", "Coffee Tables", "Accent Stools", "Wardrobes"],
      businessType: "D2C E-commerce",
      rankTrackingFrequency: "Daily",
      reportFrequency: "Weekly",
    },
    notifications: {
      ...DEFAULT_NOTIFICATIONS,
    },
    clientProfile: {
      status: "Active",
      industry: "Furniture",
      country: "India",
      website: "ravencraft.example",
      createdAt: "03 Feb 2026",
      workspaceSetup: "Complete",
    },
  },
};

export function getClientSettings(clientId: string): WorkspaceSettingsData {
  const normalized = clientId.toLowerCase().trim();
  if (MOCK_SETTINGS_STORE[normalized]) {
    return JSON.parse(JSON.stringify(MOCK_SETTINGS_STORE[normalized]));
  }

  // Fallback defaults for custom client
  return {
    clientId: normalized,
    general: {
      clientName: normalized.charAt(0).toUpperCase() + normalized.slice(1),
      websiteUrl: `https://${normalized}.in`,
      timezone: "Asia/Kolkata",
      language: "English",
      dateFormat: "DD/MM/YYYY",
      currency: "INR (₹)",
    },
    seo: {
      primaryMarket: "India",
      primaryLocations: ["Bangalore", "India"],
      priorityCategories: ["General", "Featured"],
      businessType: "D2C E-commerce",
      rankTrackingFrequency: "Daily",
      reportFrequency: "Weekly",
    },
    notifications: JSON.parse(JSON.stringify(DEFAULT_NOTIFICATIONS)),
    clientProfile: {
      status: "Active",
      industry: "Ecommerce",
      country: "India",
      website: `${normalized}.in`,
      createdAt: "12 Sep 2026",
      workspaceSetup: "Complete",
    },
  };
}
