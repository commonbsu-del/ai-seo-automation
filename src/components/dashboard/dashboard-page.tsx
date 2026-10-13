"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  RefreshCw,
  MousePointerClick,
  Eye,
  Users,
  Target,
  ShoppingCart,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/shared/metric-card";
import { PerformanceChart } from "@/components/dashboard/performance-chart";
import { RankingHealthPanel } from "@/components/dashboard/ranking-health-panel";
import { ImportantAlertsPanel } from "@/components/dashboard/important-alerts-panel";
import { OpportunitiesPanel } from "@/components/dashboard/opportunities-panel";
import { ProductSeoPanel } from "@/components/dashboard/product-seo-panel";
import { CompetitorsPanel } from "@/components/dashboard/competitors-panel";
import { TasksPanel } from "@/components/dashboard/tasks-panel";
import { CardSkeleton } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import type { ClientDashboardData } from "@/data/mock-dashboard";
import { useToast } from "@/components/ui/toast";
import { useActiveClient } from "@/contexts/client-context";

export interface DashboardContentProps {
  initialData?: ClientDashboardData;
}

export function DashboardContent({ initialData }: DashboardContentProps = {}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { activeClient, switchClient } = useActiveClient();

  const [dashboardData, setDashboardData] = React.useState<ClientDashboardData | null>(initialData || null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [fetchError, setFetchError] = React.useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const activeClientId = activeClient?.id;
  const activeClientName = activeClient?.name || dashboardData?.clientName || "Workspace";
  const activeClientSlug = activeClient?.slug || "wexley";

  // Synchronize when server updates initialData (e.g. after router.refresh on client switch)
  React.useEffect(() => {
    if (initialData) {
      setDashboardData(initialData);
    }
  }, [initialData]);

  // Fetch real data whenever the active client switches and initialData does not match
  React.useEffect(() => {
    if (!activeClientId) return;

    if (dashboardData && dashboardData.clientId === activeClientId) {
      return;
    }

    let isCancelled = false;
    async function loadData() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(`/api/seo/dashboard?client_id=${activeClientId}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!isCancelled) {
          if (json.ok && json.data) {
            setDashboardData(json.data);
          } else {
            setFetchError(json.error?.message || "Failed to load dashboard data");
          }
        }
      } catch (err: unknown) {
        if (!isCancelled) {
          const msg = err instanceof Error ? err.message : "Network error";
          setFetchError(msg);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isCancelled = true;
    };
  }, [activeClientId, dashboardData]);

  // Simulation controls for review testing
  const [simulationState, setSimulationState] = React.useState<
    "normal" | "loading" | "empty" | "partial" | "section-error"
  >("normal");

  const handleRefresh = async () => {
    if (!activeClientId) return;
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/seo/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: activeClientId }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        const message = json.data.message || `Background refresh initiated for ${activeClientName}.`;
        showToast({
          title: "Refresh Enqueued",
          description: message,
          type: "success",
        });

        // Re-fetch dashboard data after background jobs trigger to refresh view
        setTimeout(async () => {
          try {
            const dataRes = await fetch(`/api/seo/dashboard?client_id=${activeClientId}`, {
              cache: "no-store",
            });
            const dataJson = await dataRes.json();
            if (dataJson.ok && dataJson.data) {
              setDashboardData(dataJson.data);
            }
          } finally {
            setIsRefreshing(false);
          }
        }, 1200);
      } else {
        showToast({
          title: "Refresh Notice",
          description: json.error?.message || "No data sources were refreshed.",
          type: "info",
        });
        setIsRefreshing(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to trigger refresh";
      showToast({
        title: "Refresh Error",
        description: msg,
        type: "error",
      });
      setIsRefreshing(false);
    }
  };

  const handleRetrySection = () => {
    setSimulationState("normal");
    showToast({
      title: "Ranking Data Restored",
      description: "Successfully re-established Search Console data feed.",
      type: "success",
    });
  };

  // Prepare product SEO data for partial state simulation
  const productData = React.useMemo(() => {
    if (!dashboardData) return undefined;
    if (simulationState === "partial") {
      return {
        ...dashboardData.productSeo,
        hasShopifyConnected: false,
      };
    }
    return dashboardData.productSeo;
  }, [dashboardData, simulationState]);

  // Truthful empty / error fallback if no client data is available
  if (isLoading && !dashboardData) {
    return (
      <div className="space-y-6 pb-16 animate-pulse">
        <CardSkeleton className="h-20" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <CardSkeleton className="h-80" />
      </div>
    );
  }

  if (fetchError && !dashboardData) {
    return (
      <div className="space-y-6 pb-16">
        <ErrorState
          title="Unable to load dashboard data"
          message={fetchError}
          onRetry={() => {
            if (activeClientId) {
              setIsLoading(true);
              setFetchError(null);
              fetch(`/api/seo/dashboard?client_id=${activeClientId}`, { cache: "no-store" })
                .then((r) => r.json())
                .then((j) => {
                  if (j.ok && j.data) setDashboardData(j.data);
                  else setFetchError(j.error?.message || "Failed to load dashboard data");
                })
                .catch((e) => setFetchError(e.message))
                .finally(() => setIsLoading(false));
            }
          }}
        />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="space-y-6 pb-16">
        <EmptyState
          title="No client selected"
          description="Please select an active workspace to view SEO performance data."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* 0. DASHBOARD HEADER */}
      <PageHeader
        title={`${dashboardData.clientName} SEO Overview`}
        description={
          (dashboardData as { reportingPeriod?: { label?: string } }).reportingPeriod?.label
            ? `Reporting Period: ${(dashboardData as { reportingPeriod?: { label?: string } }).reportingPeriod?.label} • Organic search visibility, keyword rankings, and catalog telemetry.`
            : "Monitor organic performance, rankings, opportunities, product SEO and competitor activity."
        }
        lastUpdated={dashboardData.lastUpdated}
        badge={
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-900">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-600 dark:text-slate-300">
              Active Client: {dashboardData.clientName}
            </span>
          </div>
        }
        primaryAction={
          <Link href="/manager">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Sparkles className="h-3.5 w-3.5 text-blue-200" />}
            >
              Ask SEO Manager
            </Button>
          </Link>
        }
        secondaryActions={
          <Button
            variant="outline"
            size="sm"
            isLoading={isRefreshing}
            onClick={handleRefresh}
            leftIcon={<RefreshCw className="h-3.5 w-3.5 text-slate-500" />}
          >
            Refresh
          </Button>
        }
      />

      {/* Simulator Toolbar (allows testing all requested Phase 3 states without code modifications) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-100/70 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-500 text-[11px] uppercase tracking-wider">
            Workspace:
          </span>
          <div className="inline-flex rounded-md shadow-xs bg-white dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => switchClient("wexley")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                activeClientSlug === "wexley"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Wexley
            </button>
            <button
              type="button"
              onClick={() => switchClient("ravencraft")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                activeClientSlug === "ravencraft"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Ravencraft
            </button>
          </div>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          <span className="font-semibold text-slate-500 text-[11px] uppercase tracking-wider">
            State:
          </span>
          <div className="inline-flex rounded-md shadow-xs bg-white dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSimulationState("normal")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                simulationState === "normal"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Default
            </button>
            <button
              type="button"
              onClick={() => setSimulationState("loading")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                simulationState === "loading"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Skeleton Loading
            </button>
            <button
              type="button"
              onClick={() => setSimulationState("partial")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                simulationState === "partial"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Partial Data (Shopify Disconnected)
            </button>
            <button
              type="button"
              onClick={() => setSimulationState("section-error")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                simulationState === "section-error"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Section Error
            </button>
            <button
              type="button"
              onClick={() => setSimulationState("empty")}
              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                simulationState === "empty"
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Empty Dashboard
            </button>
          </div>
        </div>

        {/* Compact Data Source Status Indicator */}
        <div className="hidden lg:flex items-center gap-2 font-mono text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>GSC: Connected</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>GA4: Connected</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                simulationState === "partial" ? "bg-amber-400" : "bg-emerald-500"
              }`}
            />
            <span>
              Shopify: {simulationState === "partial" ? "Disconnected" : "Connected"}
            </span>
          </span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SIMULATED FULL SKELETON LOADING STATE */}
      {/* ======================================================== */}
      {simulationState === "loading" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <CardSkeleton className="h-80" />
            </div>
            <div>
              <CardSkeleton className="h-80" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardSkeleton className="h-64" />
            <CardSkeleton className="h-64" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardSkeleton className="h-64" />
            <CardSkeleton className="h-64" />
          </div>

          <CardSkeleton className="h-64" />
        </div>
      )}

      {/* ======================================================== */}
      {/* SIMULATED EMPTY DASHBOARD STATE */}
      {/* ======================================================== */}
      {simulationState === "empty" && (
        <EmptyState
          title="No SEO data yet"
          description={`Connect Google Search Console, Analytics 4, or Shopify and run your first automated SEO sync to populate ${dashboardData.clientName} command centre.`}
          actionText="Manage Integrations"
          onAction={() => router.push(activeClient?.id ? `/clients/${activeClient.id}/integrations` : "/integrations")}
          secondaryActionText="Restore Mock Data"
          onSecondaryAction={() => setSimulationState("normal")}
        />
      )}

      {/* ======================================================== */}
      {/* NORMAL & PARTIAL & SECTION-ERROR STATES */}
      {/* ======================================================== */}
      {simulationState !== "loading" && simulationState !== "empty" && (
        <div className="space-y-6">
          {/* SECTION 1 — PERFORMANCE KPI CARDS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard
              title={dashboardData.kpis.clicks.title}
              value={dashboardData.kpis.clicks.value}
              change={dashboardData.kpis.clicks.change}
              changeType={dashboardData.kpis.clicks.changeType}
              comparisonText={dashboardData.kpis.clicks.comparisonText}
              icon={MousePointerClick}
              tooltip={dashboardData.kpis.clicks.tooltipText}
            />

            <MetricCard
              title={dashboardData.kpis.impressions.title}
              value={dashboardData.kpis.impressions.value}
              change={dashboardData.kpis.impressions.change}
              changeType={dashboardData.kpis.impressions.changeType}
              comparisonText={dashboardData.kpis.impressions.comparisonText}
              icon={Eye}
              tooltip={dashboardData.kpis.impressions.tooltipText}
            />

            <MetricCard
              title={dashboardData.kpis.users.title}
              value={dashboardData.kpis.users.value}
              change={dashboardData.kpis.users.change}
              changeType={dashboardData.kpis.users.changeType}
              comparisonText={dashboardData.kpis.users.comparisonText}
              icon={Users}
              tooltip={dashboardData.kpis.users.tooltipText}
            />

            <MetricCard
              title={dashboardData.kpis.averagePosition.title}
              value={dashboardData.kpis.averagePosition.value}
              change={dashboardData.kpis.averagePosition.change}
              changeType={dashboardData.kpis.averagePosition.changeType}
              comparisonText={dashboardData.kpis.averagePosition.comparisonText}
              icon={Target}
              tooltip={dashboardData.kpis.averagePosition.tooltipText}
            />

            <MetricCard
              title={dashboardData.kpis.conversions.title}
              value={dashboardData.kpis.conversions.value}
              change={dashboardData.kpis.conversions.change}
              changeType={dashboardData.kpis.conversions.changeType}
              comparisonText={dashboardData.kpis.conversions.comparisonText}
              icon={ShoppingCart}
              tooltip={dashboardData.kpis.conversions.tooltipText}
            />
          </section>

          {/* SECTION 2 & 3 — PERFORMANCE CHART + RANKING HEALTH */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Performance Chart (8 cols) */}
            <div className="lg:col-span-8">
              <PerformanceChart data={dashboardData.performanceHistory} kpis={dashboardData.kpis} />
            </div>

            {/* Ranking Health (4 cols) */}
            <div className="lg:col-span-4">
              {simulationState === "section-error" ? (
                <div className="h-full">
                  <ErrorState
                    title="Unable to load ranking data"
                    message="GSC rank tracker endpoint rate-limited. Other dashboard sections remain active."
                    errorCode="ERR_GSC_SERP_TIMEOUT"
                    onRetry={handleRetrySection}
                    className="h-full min-h-[380px] justify-center"
                  />
                </div>
              ) : (
                <RankingHealthPanel data={dashboardData.rankingHealth} />
              )}
            </div>
          </section>

          {/* SECTION 4 & 5 — IMPORTANT ALERTS + OPPORTUNITIES */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <ImportantAlertsPanel alerts={dashboardData.alerts} />
            <OpportunitiesPanel opportunities={dashboardData.opportunities} />
          </section>

          {/* SECTION 6 & 7 — PRODUCT SEO + COMPETITORS */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <ProductSeoPanel
              data={productData || dashboardData.productSeo}
              clientId={dashboardData.clientId}
            />
            <CompetitorsPanel data={dashboardData.competitors} />
          </section>

          {/* SECTION 8 — TASKS */}
          <section>
            <TasksPanel data={dashboardData.tasks} />
          </section>
        </div>
      )}
    </div>
  );
}
