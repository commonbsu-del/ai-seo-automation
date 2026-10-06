"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { MOCK_CLIENT_WORKSPACES } from "@/data/mock-clients";
import {
  getClientDataSources,
  type ClientDataSource,
} from "@/data/mock-integrations";
import { IntegrationsHeader } from "./integrations-header";
import { IntegrationSummary } from "./integration-summary";
import { IntegrationCard } from "./integration-card";
import { ManageIntegrationSheet } from "./manage-integration-sheet";
import { SyncAllDialog } from "./sync-all-dialog";
import { PlatformServices } from "./platform-services";
import { EmptyState } from "@/components/shared/empty-state";
import { useToast } from "@/components/ui/toast";

import { useActiveClient } from "@/contexts/client-context";

export function IntegrationsPageContent({ initialSources }: { initialSources?: ClientDataSource[] }) {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const clientName = activeClient?.name || "Wexley";
  const clientId = activeClient?.id || "wexley";
  const clientSlug = activeClient?.slug || "wexley";

  // Real Client Data Sources State from Supabase
  const [sources, setSources] = React.useState<ClientDataSource[]>(() =>
    initialSources && initialSources.length > 0 ? initialSources : getClientDataSources(clientSlug)
  );

  // Sync state tracking per source id
  const [syncingMap, setSyncingMap] = React.useState<Record<string, boolean>>({});

  // Sync All state
  const [syncAllOpen, setSyncAllOpen] = React.useState(false);

  // Manage Sheet state
  const [managingSource, setManagingSource] = React.useState<ClientDataSource | null>(null);

  // Update sources when initialSources changes (e.g. On active client switch)
  React.useEffect(() => {
    if (initialSources && initialSources.length > 0) {
      setSources(initialSources);
    } else {
      setSources(getClientDataSources(clientSlug));
    }
    setSyncingMap({});
    setManagingSource(null);
  }, [initialSources, clientSlug]);

  // Derived counts for summary strip
  const connectedCount = sources.filter((s) => s.status === "Connected").length;
  const actionRequiredCount = sources.filter((s) => s.status === "Action Required").length;
  const syncingCount =
    sources.filter((s) => s.status === "Syncing").length +
    Object.values(syncingMap).filter(Boolean).length;
  const platformManagedCount = 2; // DataForSEO + Gemini

  // Handle single source sync
  const handleSyncSource = (source: ClientDataSource) => {
    setSyncingMap((prev) => ({ ...prev, [source.id]: true }));
    showToast({
      title: "Sync Started",
      description: `Synchronizing data for ${source.name}...`,
      type: "info",
    });

    setTimeout(() => {
      setSyncingMap((prev) => ({ ...prev, [source.id]: false }));
      setSources((prev) =>
        prev.map((s) =>
          s.id === source.id
            ? {
                ...s,
                status: "Connected",
                lastSync: "Just now",
                lastSuccessfulSync: "Today just now",
                statusMessage: undefined,
              }
            : s
        )
      );
      showToast({
        title: "Sync Complete",
        description: `${source.name} synchronized successfully.`,
        type: "success",
      });
    }, 1200);
  };

  // Handle mock connect
  const handleConnectSource = (source: ClientDataSource) => {
    const defaultProperty =
      source.provider === "gsc"
        ? `sc-domain:${clientSlug}.in`
        : source.provider === "ga4"
        ? `${clientName} Web — GA4`
        : `${clientSlug}.myshopify.com`;

    setSources((prev) =>
      prev.map((s) =>
        s.id === source.id
          ? {
              ...s,
              status: "Connected",
              property: source.provider !== "shopify" ? defaultProperty : undefined,
              storeDomain: source.provider === "shopify" ? defaultProperty : undefined,
              productsCount: source.provider === "shopify" ? 42 : undefined,
              account: `marketing@${clientSlug}.example`,
              lastSync: "Just now",
              lastSuccessfulSync: "Today just now",
              connectedAt: "Today",
            }
          : s
      )
    );

    showToast({
      title: "Integration Connected",
      description: `${source.name} connected to ${clientName}.`,
      type: "success",
    });
  };

  // Handle mock reconnect
  const handleReconnectSource = (source: ClientDataSource) => {
    setSources((prev) =>
      prev.map((s) =>
        s.id === source.id
          ? {
              ...s,
              status: "Connected",
              statusMessage: undefined,
              lastSync: "Just now",
              lastSuccessfulSync: "Today just now",
            }
          : s
      )
    );

    showToast({
      title: "Reconnection Successful",
      description: `Reauthorized connection for ${source.name}.`,
      type: "success",
    });
  };

  // Handle mock disconnect
  const handleDisconnectConfirm = (source: ClientDataSource) => {
    setSources((prev) =>
      prev.map((s) =>
        s.id === source.id
          ? {
              ...s,
              status: "Disconnected",
              property: undefined,
              propertyId: undefined,
              storeDomain: undefined,
              account: undefined,
              lastSync: undefined,
              statusMessage: undefined,
            }
          : s
      )
    );

    showToast({
      title: "Integration Disconnected",
      description: `${source.name} has been disconnected from ${clientName}.`,
      type: "info",
    });
  };

  // Handle property change
  const handleChangeProperty = (updatedSource: ClientDataSource) => {
    setSources((prev) =>
      prev.map((s) => (s.id === updatedSource.id ? updatedSource : s))
    );

    showToast({
      title: "Property Updated",
      description: `Associated property for ${updatedSource.name} was updated.`,
      type: "success",
    });
  };

  // Handle Sync All completion
  const handleSyncAllComplete = () => {
    setSources((prev) =>
      prev.map((s) =>
        s.status === "Disconnected"
          ? s
          : {
              ...s,
              status: "Connected",
              lastSync: "Just now",
              lastSuccessfulSync: "Today just now",
              statusMessage: undefined,
            }
      )
    );

    showToast({
      title: "All Sources Synced",
      description: `Refreshed all active data sources for ${clientName}.`,
      type: "success",
    });
  };

  // Connect all missing sources when empty state button is clicked
  const handleConnectAll = () => {
    setSources((prev) =>
      prev.map((s) => ({
        ...s,
        status: "Connected",
        property:
          s.provider === "gsc"
            ? `sc-domain:${clientSlug}.in`
            : s.provider === "ga4"
            ? `${clientName} Web — GA4`
            : undefined,
        storeDomain: s.provider === "shopify" ? `${clientSlug}.myshopify.com` : undefined,
        productsCount: s.provider === "shopify" ? 46 : undefined,
        account: `marketing@${clientSlug}.example`,
        lastSync: "Just now",
        lastSuccessfulSync: "Today just now",
        connectedAt: "Today",
      }))
    );

    showToast({
      title: "Data Sources Configured",
      description: `Default data sources connected for ${clientName}.`,
      type: "success",
    });
  };

  const allDisconnected = sources.every((s) => s.status === "Disconnected");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <IntegrationsHeader
        clientName={clientName}
        connectedCount={connectedCount}
        totalClientSources={sources.length}
        onSyncAll={() => setSyncAllOpen(true)}
      />

      {/* Compact Summary Strip */}
      <IntegrationSummary
        connectedCount={connectedCount}
        actionRequiredCount={actionRequiredCount}
        syncingCount={syncingCount}
        platformManagedCount={platformManagedCount}
      />

      {/* Section 1: Client Data Sources */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Client Data Sources
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Connections that provide SEO, analytics and product data for this client.
          </p>
        </div>

        {allDisconnected ? (
          <EmptyState
            title="No client data sources connected"
            description="Connect Search Console, Analytics and Shopify to populate SEO data and track keyword rankings."
            actionText="Connect Data Sources"
            onAction={handleConnectAll}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sources.map((source) => (
              <IntegrationCard
                key={source.id}
                source={source}
                onSync={handleSyncSource}
                onManage={(src) => setManagingSource(src)}
                onConnect={handleConnectSource}
                onReconnect={handleReconnectSource}
                isSyncing={!!syncingMap[source.id]}
              />
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Platform Services */}
      <PlatformServices />

      {/* Manage Sheet Drawer */}
      <ManageIntegrationSheet
        source={managingSource}
        open={!!managingSource}
        onClose={() => setManagingSource(null)}
        clientName={clientName}
        onSyncNow={handleSyncSource}
        onDisconnectConfirm={handleDisconnectConfirm}
        onChangeProperty={handleChangeProperty}
        onReconnect={handleReconnectSource}
        isSyncing={managingSource ? !!syncingMap[managingSource.id] : false}
      />

      {/* Sync All Flow Modal */}
      <SyncAllDialog
        open={syncAllOpen}
        onOpenChange={setSyncAllOpen}
        clientName={clientName}
        onComplete={handleSyncAllComplete}
      />
    </div>
  );
}
