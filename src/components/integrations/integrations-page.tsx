"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import type { ClientDataSource } from "@/data/mock-integrations";
import { IntegrationsHeader } from "./integrations-header";
import { IntegrationSummary } from "./integration-summary";
import { IntegrationCard } from "./integration-card";
import { ManageIntegrationSheet } from "./manage-integration-sheet";
import { ConnectIntegrationDialog } from "./connect-integration-dialog";
import { SyncAllDialog } from "./sync-all-dialog";
import { PlatformServices } from "./platform-services";
import { EmptyState } from "@/components/shared/empty-state";
import { useToast } from "@/components/ui/toast";
import { useActiveClient } from "@/contexts/client-context";

interface IntegrationsPageContentProps {
  initialSources?: ClientDataSource[];
}

export function IntegrationsPageContent({ initialSources }: IntegrationsPageContentProps) {
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();

  const clientName = activeClient?.name || "Client";
  const clientId = activeClient?.id || "";
  const searchParams = useSearchParams();

  // Real Client Data Sources State from Supabase
  const [sources, setSources] = React.useState<ClientDataSource[]>(() => initialSources || []);
  const [loading, setLoading] = React.useState(false);

  // Sync state tracking per source id
  const [syncingMap, setSyncingMap] = React.useState<Record<string, boolean>>({});

  // Sync All state
  const [syncAllOpen, setSyncAllOpen] = React.useState(false);

  // Manage Sheet state
  const [managingSource, setManagingSource] = React.useState<ClientDataSource | null>(null);

  // Connect Dialog state
  const [connectingSource, setConnectingSource] = React.useState<ClientDataSource | null>(null);

  // Track previous client ID to detect switches immediately
  const prevClientIdRef = React.useRef(clientId);

  // Track if oauth params have been processed to avoid repeating toast
  const processedOAuthRef = React.useRef(false);

  const reloadSources = React.useCallback(async (targetClientId: string) => {
    if (!targetClientId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/seo/integrations?client_id=${targetClientId}`);
      if (!res.ok) throw new Error("Failed to load integrations");
      const data = await res.json();
      if (data.ok && Array.isArray(data.sources)) {
        setSources(data.sources);
      }
    } catch (err) {
      console.error("Error refreshing integrations:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update sources when active client switches
  React.useEffect(() => {
    if (clientId !== prevClientIdRef.current) {
      prevClientIdRef.current = clientId;
      // Immediately reset stale state to prevent leaking previous client metadata
      setSources([]);
      setSyncingMap({});
      setManagingSource(null);
      setConnectingSource(null);

      if (clientId) {
        reloadSources(clientId);
      }
    } else if (initialSources && initialSources.length > 0 && sources.length === 0) {
      setSources(initialSources);
    }
  }, [clientId, initialSources, reloadSources, sources.length]);

  // Handle OAuth callback parameters (e.g. ?connected=shopify or ?error=...)
  React.useEffect(() => {
    if (processedOAuthRef.current) return;
    const connectedParam = searchParams.get("connected");
    const errorParam = searchParams.get("error");

    if (connectedParam === "shopify") {
      processedOAuthRef.current = true;
      showToast({
        title: "Shopify Connected",
        description: "Shopify store successfully connected and authorized.",
        type: "success",
      });
      if (clientId) {
        reloadSources(clientId);
      }
    } else if (errorParam) {
      processedOAuthRef.current = true;
      const detailsParam = searchParams.get("details");
      showToast({
        title: "Connection Failed",
        description: `Failed to connect Shopify: ${errorParam.replace(/_/g, " ")}${detailsParam ? ` (${detailsParam})` : ""}`,
        type: "error",
      });
    }
  }, [searchParams, clientId, reloadSources, showToast]);

  // Derived counts for summary strip
  const connectedCount = sources.filter((s) => s.status === "Connected").length;
  const actionRequiredCount = sources.filter((s) => s.status === "Action Required").length;
  const syncingCount =
    sources.filter((s) => s.status === "Syncing").length +
    Object.values(syncingMap).filter(Boolean).length;
  const platformManagedCount = 2; // DataForSEO + Gemini

  // Handle single source real sync
  const handleSyncSource = async (source: ClientDataSource) => {
    if (!clientId) return;
    setSyncingMap((prev) => ({ ...prev, [source.id]: true }));
    showToast({
      title: "Sync Started",
      description: `Synchronizing data for ${source.name}...`,
      type: "info",
    });

    try {
      const res = await fetch("/api/seo/integrations/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: clientId, provider: source.provider }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to trigger sync");
      }

      showToast({
        title: "Sync Queued",
        description: `${source.name} synchronization queued (Job ID: ${data.jobId || "Active"}).`,
        type: "success",
      });

      // Reload real persisted status
      await reloadSources(clientId);
    } catch (err: unknown) {
      showToast({
        title: "Sync Failed",
        description: err instanceof Error ? err.message : "Sync request failed",
        type: "error",
      });
    } finally {
      setSyncingMap((prev) => ({ ...prev, [source.id]: false }));
    }
  };

  // Open real connect dialog
  const handleConnectSource = (source: ClientDataSource) => {
    setConnectingSource(source);
  };

  // Handle real connect submission
  const handleConnectConfirm = async (
    source: ClientDataSource,
    config: { property?: string; propertyId?: string; storeDomain?: string; account?: string }
  ) => {
    if (!clientId) return;

    // For Shopify, if store domain is specified, check if OAuth authorization is available
    if (source.provider === "shopify" && config.storeDomain) {
      try {
        const authRes = await fetch("/api/seo/integrations/shopify/authorize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client_id: clientId,
            shop: config.storeDomain,
          }),
        });

        const authData = await authRes.json();
        if (authRes.ok && authData.ok && authData.authorize_url) {
          showToast({
            title: "Redirecting to Shopify",
            description: "Redirecting to Shopify merchant authorization...",
            type: "info",
          });
          window.location.href = authData.authorize_url;
          return;
        }
      } catch {
        // Fall back to direct configure if authorize endpoint was not invoked
      }
    }

    const res = await fetch("/api/seo/integrations/configure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        provider: source.provider,
        ...config,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "Failed to configure integration");
    }

    showToast({
      title: "Integration Connected",
      description: `${source.name} connected for ${clientName}.`,
      type: "success",
    });

    await reloadSources(clientId);
  };

  // Handle real disconnect
  const handleDisconnectConfirm = async (source: ClientDataSource) => {
    if (!clientId) return;
    try {
      const res = await fetch("/api/seo/integrations/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          provider: source.provider,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to disconnect integration");
      }

      showToast({
        title: "Integration Disconnected",
        description: `${source.name} has been disconnected for ${clientName}.`,
        type: "info",
      });

      await reloadSources(clientId);
    } catch (err: unknown) {
      showToast({
        title: "Disconnect Failed",
        description: err instanceof Error ? err.message : "Failed to disconnect",
        type: "error",
      });
    }
  };

  // Handle property change
  const handleChangeProperty = async (source: ClientDataSource, newProperty: string) => {
    if (!clientId) return;
    try {
      const payload: Record<string, unknown> = {
        client_id: clientId,
        provider: source.provider,
      };

      if (source.provider === "shopify") {
        payload.storeDomain = newProperty;
      } else if (source.provider === "ga4") {
        payload.propertyId = newProperty;
      } else {
        payload.property = newProperty;
      }

      const res = await fetch("/api/seo/integrations/configure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to update property");
      }

      showToast({
        title: "Property Updated",
        description: `Associated property for ${source.name} was updated.`,
        type: "success",
      });

      await reloadSources(clientId);
    } catch (err: unknown) {
      showToast({
        title: "Update Failed",
        description: err instanceof Error ? err.message : "Failed to update property",
        type: "error",
      });
    }
  };

  // Handle Sync All completion
  const handleSyncAllComplete = async () => {
    if (clientId) {
      await reloadSources(clientId);
    }
    showToast({
      title: "Sync Finished",
      description: `Active data sources refreshed for ${clientName}.`,
      type: "success",
    });
  };

  const allDisconnected = sources.length > 0 && sources.every((s) => s.status === "Disconnected");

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

        {loading && sources.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 rounded-xl border border-slate-200/90 bg-slate-50/50 animate-pulse dark:border-slate-800 dark:bg-slate-900/50"
              />
            ))}
          </div>
        ) : allDisconnected ? (
          <EmptyState
            title="No client data sources connected"
            description="Connect Search Console, Analytics, and Shopify to populate real SEO data and track keyword rankings."
            actionText="Connect Data Source"
            onAction={() => {
              const first = sources[0];
              if (first) setConnectingSource(first);
            }}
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
                onReconnect={handleConnectSource}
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
        onReconnect={handleConnectSource}
        isSyncing={managingSource ? !!syncingMap[managingSource.id] : false}
      />

      {/* Connect Integration Dialog */}
      <ConnectIntegrationDialog
        source={connectingSource}
        open={!!connectingSource}
        onOpenChange={(open) => !open && setConnectingSource(null)}
        clientName={clientName}
        onConnectConfirm={handleConnectConfirm}
      />

      {/* Sync All Flow Modal */}
      <SyncAllDialog
        open={syncAllOpen}
        onOpenChange={setSyncAllOpen}
        clientName={clientName}
        clientId={clientId}
        sources={sources}
        onComplete={handleSyncAllComplete}
      />
    </div>
  );
}
