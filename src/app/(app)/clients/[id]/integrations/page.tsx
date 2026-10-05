"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Shield } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClientTabsNav } from "@/components/clients/client-tabs-nav";
import { IntegrationCard } from "@/components/clients/integration-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  getClientById,
  PLATFORM_SERVICES,
  type ClientIntegration,
} from "@/data/mock-clients";
import { useToast } from "@/components/ui/toast";

export default function ClientIntegrationsPage() {
  const params = useParams();
  const clientId = (params?.id as string) || "wexley";
  const client = getClientById(clientId);
  const { showToast } = useToast();

  const [integrations, setIntegrations] = React.useState<ClientIntegration[]>(
    client.integrations
  );

  // Active configuration dialog state
  const [selectedIntegration, setSelectedIntegration] =
    React.useState<ClientIntegration | null>(null);

  // Preview state switcher: "normal" | "issues" | "empty" | "error"
  const [previewScenario, setPreviewScenario] = React.useState<
    "normal" | "issues" | "empty" | "error"
  >("normal");

  const handleReconnect = (integration: ClientIntegration) => {
    setSelectedIntegration(integration);
  };

  const handleRetry = (integration: ClientIntegration) => {
    showToast({
      title: "Reconnecting...",
      description: `Retrying store catalog synchronization for ${integration.name}.`,
      type: "info",
    });
    setTimeout(() => {
      setIntegrations((prev) =>
        prev.map((i) =>
          i.id === integration.id
            ? { ...i, status: "Connected", errorMessage: undefined }
            : i
        )
      );
      showToast({
        title: "Connection Restored",
        description: `${integration.name} is now connected.`,
        type: "success",
      });
    }, 800);
  };

  // Get active integrations based on scenario
  const getActiveIntegrations = (): ClientIntegration[] => {
    if (previewScenario === "issues") {
      return [
        {
          id: "gsc-demo",
          provider: "gsc",
          name: "Google Search Console",
          description: "Monitor organic search performance, impressions, and CTR.",
          status: "Connected",
          account: `marketing@${client.domain}`,
          property: `sc-domain:${client.domain}`,
          lastSync: "12 minutes ago",
        },
        {
          id: "ga4-demo",
          provider: "ga4",
          name: "Google Analytics 4",
          description: "Track conversions, landing page sessions, and user engagement.",
          status: "Action Required",
          errorMessage: "Connection expired. OAuth authorization refresh required.",
          account: `marketing@${client.domain}`,
          property: `${client.name} GA4 Stream`,
        },
        {
          id: "shopify-demo",
          provider: "shopify",
          name: "Shopify Store",
          description: "Sync product catalog, canonical tags, and stock inventory.",
          status: "Error",
          errorMessage: "Unable to sync store. Store API rate-limit exceeded.",
          storeDomain: `${client.id}.myshopify.com`,
        },
      ];
    }
    return integrations;
  };

  const activeList = getActiveIntegrations();

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <PageHeader
        title={`${client.name} Integrations`}
        description="Manage data sources and analytics connectors for this client workspace."
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "Clients", href: "/clients" },
          { label: client.name, href: `/clients/${client.id}` },
          { label: "Integrations" },
        ]}
      />

      {/* Subnavigation Tabs */}
      <ClientTabsNav
        clientId={client.id}
        clientName={client.name}
        websiteUrl={client.websiteUrl}
      />

      {/* Scenario Preview Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-100/70 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500 text-[11px] uppercase tracking-wider">
            Preview Scenario:
          </span>
          <div className="inline-flex rounded-md shadow-xs bg-white dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setPreviewScenario("normal")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewScenario === "normal"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Normal (Active)
            </button>
            <button
              type="button"
              onClick={() => setPreviewScenario("issues")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewScenario === "issues"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Simulate Action Required & Error States
            </button>
            <button
              type="button"
              onClick={() => setPreviewScenario("empty")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewScenario === "empty"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Empty State
            </button>
            <button
              type="button"
              onClick={() => setPreviewScenario("error")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewScenario === "error"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              API Error
            </button>
          </div>
        </div>
      </div>

      {/* Simulated Error State */}
      {previewScenario === "error" && (
        <ErrorState
          title="Unable to load integrations"
          message="Failed to query the integration health manager. Please verify your internet connection."
          errorCode="ERR_CONNECTOR_REGISTRY_503"
          onRetry={() => {
            setPreviewScenario("normal");
            showToast({ title: "Connectors reloaded", type: "success" });
          }}
        />
      )}

      {/* Simulated Empty State */}
      {previewScenario === "empty" && (
        <EmptyState
          title="No data sources connected"
          description={`Connect Search Console, Analytics, or Shopify to start collecting SEO data for ${client.name}.`}
          actionText="Connect Data Source"
          onAction={() => setPreviewScenario("normal")}
        />
      )}

      {/* Normal & Issues State */}
      {(previewScenario === "normal" || previewScenario === "issues") && (
        <div className="space-y-8">
          {/* Section: Client-Owned Data Sources */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Client Data Sources
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Connectors owned by {client.name}. Secure read-only credentials are used.
                </p>
              </div>
              <Badge variant="neutral" className="text-xs">
                3 Supported Providers
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {activeList.map((integration) => (
                <IntegrationCard
                  key={integration.id}
                  integration={integration}
                  onConnect={(i) => setSelectedIntegration(i)}
                  onManage={(i) => setSelectedIntegration(i)}
                  onReconnect={handleReconnect}
                  onRetry={handleRetry}
                />
              ))}
            </div>
          </div>

          {/* Section: Platform Services (Managed by BrandSure) */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Platform Services
                  </h2>
                  <Badge variant="default" className="text-[10px]">
                    Managed by BrandSure
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Core infrastructure services operated at the agency level. All clients automatically inherit these services.
                </p>
              </div>
              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded">
                ● 100% Operational
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLATFORM_SERVICES.map((srv) => (
                <div
                  key={srv.name}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-800/80"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                      {srv.name}
                    </span>
                    <Badge variant="success" className="text-[9px] px-1.5 py-0">
                      Active
                    </Badge>
                  </div>
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 font-mono mb-1.5">
                    Provider: {srv.provider}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {srv.description}
                  </p>
                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Tier: Platform Infrastructure</span>
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Managed by BrandSure
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Integration Configuration Dialog */}
      {selectedIntegration && (
        <Dialog
          open={!!selectedIntegration}
          onOpenChange={(open) => !open && setSelectedIntegration(null)}
        >
          <DialogContent title={`Configure ${selectedIntegration.name}`}>
            <DialogHeader>
              <DialogTitle>Configure {selectedIntegration.name}</DialogTitle>
              <DialogDescription>
                Manage property mapping and sync frequency for {client.name}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg dark:bg-slate-800 space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Target Workspace: {client.name}
                </span>
                <p className="text-[11px] text-slate-500">
                  Data collected is private to this client workspace only.
                </p>
              </div>

              {selectedIntegration.provider === "gsc" && (
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Selected Search Console Property
                  </label>
                  <Input
                    defaultValue={selectedIntegration.property || `sc-domain:${client.domain}`}
                    className="mt-1 font-mono text-xs"
                  />
                </div>
              )}

              {selectedIntegration.provider === "ga4" && (
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    GA4 Measurement Stream ID
                  </label>
                  <Input
                    defaultValue={selectedIntegration.propertyId || "123456789"}
                    className="mt-1 font-mono text-xs"
                  />
                </div>
              )}

              {selectedIntegration.provider === "shopify" && (
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Store Domain
                  </label>
                  <Input
                    defaultValue={selectedIntegration.storeDomain || `${client.id}.myshopify.com`}
                    className="mt-1 font-mono text-xs"
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedIntegration(null)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedIntegration(null);
                  showToast({
                    title: "Settings Saved",
                    description: `Updated connector settings for ${selectedIntegration.name}.`,
                    type: "success",
                  });
                }}
              >
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
