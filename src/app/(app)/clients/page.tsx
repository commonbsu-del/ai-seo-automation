"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  ExternalLink,
  LayoutGrid,
  Table as TableIcon,
  Search,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { MOCK_CLIENT_WORKSPACES, ROLE_DEFINITIONS, type ClientWorkspace, type ClientRole, type ClientStatus } from "@/data/mock-clients";
import type { AccessibleClient } from "@/lib/auth/client-access";
import { TableSkeleton } from "@/components/shared/loading-state";

export default function ClientsPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = React.useState<"table" | "grid">("table");
  const [search, setSearch] = React.useState("");
  const [simulatedState, setSimulatedState] = React.useState<"normal" | "empty" | "error" | "loading">("normal");
  const [clients, setClients] = React.useState<ClientWorkspace[]>([]);
  const [isLoadingClients, setIsLoadingClients] = React.useState(true);

  React.useEffect(() => {
    let isMounted = true;
    async function loadClients() {
      try {
        const res = await fetch("/api/clients");
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.clients && Array.isArray(json.data.clients) && isMounted) {
            if (json.data.clients.length === 0) {
              setClients([]);
              setIsLoadingClients(false);
              return;
            }
            // Map real accessible clients to workspace UI format
            const mapped: ClientWorkspace[] = (json.data.clients as AccessibleClient[]).map((c) => {
              const existingMock = MOCK_CLIENT_WORKSPACES.find(
                (m) => m.id === c.slug || m.name.toLowerCase() === c.name.toLowerCase()
              );

              const roleMapping: ClientRole =
                c.role === "agency_admin"
                  ? "Agency Admin"
                  : c.role === "agency_manager"
                  ? "Agency Manager"
                  : c.role === "client_admin"
                  ? "Client Admin"
                  : c.role === "client_user"
                  ? "Client User"
                  : "Viewer";

              return {
                id: c.slug || c.id,
                name: c.name,
                domain: c.domain || (existingMock?.domain ?? `${c.slug || "client"}.com`),
                websiteUrl: c.websiteUrl || existingMock?.websiteUrl || `https://${c.domain || "example.com"}`,
                industry: c.industry || existingMock?.industry || "Ecommerce",
                status: (c.status as ClientStatus) || "Active",
                currentUserRole: roleMapping,
                country: "India",
                timezone: "Asia/Kolkata",
                primaryMarket: "India",
                primaryLocation: "Bangalore",
                language: "English",
                businessType: "Ecommerce",
                priorityCategories: existingMock?.priorityCategories || ["General SEO"],
                rankTrackingFrequency: existingMock?.rankTrackingFrequency || "Daily",
                reportFrequency: existingMock?.reportFrequency || "Weekly",
                integrationsCount: existingMock?.integrationsCount || { connected: 2, total: 3 },
                users: existingMock?.users || [],
                integrations: existingMock?.integrations || [],
                createdAt: "2026",
              };
            });
            setClients(mapped);
          }
        }
      } catch {
        // Fallback to empty list
        if (isMounted) setClients([]);
      } finally {
        if (isMounted) setIsLoadingClients(false);
      }
    }
    loadClients();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.domain.toLowerCase().includes(search.toLowerCase()) ||
      c.industry.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <PageHeader
        title="Clients"
        description="Select a client workspace or create a new one."
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "Clients" },
        ]}
        primaryAction={
          <Link href="/clients/new">
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              + Add Client
            </Button>
          </Link>
        }
        secondaryActions={
          <div className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              title="Table view"
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === "table"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid card view"
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === "grid"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      {/* Demo State Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-100/70 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500 text-[11px] uppercase tracking-wider">
            Preview State:
          </span>
          <div className="inline-flex rounded-md shadow-xs bg-white dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSimulatedState("normal")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                simulatedState === "normal"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Default (3 Workspaces)
            </button>
            <button
              type="button"
              onClick={() => setSimulatedState("loading")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                simulatedState === "loading"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Loading Skeleton
            </button>
            <button
              type="button"
              onClick={() => setSimulatedState("empty")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                simulatedState === "empty"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Empty State
            </button>
            <button
              type="button"
              onClick={() => setSimulatedState("error")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                simulatedState === "error"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Error State
            </button>
          </div>
        </div>

        {/* Search Input */}
        {simulatedState === "normal" && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter clients..."
              className="h-8 w-full rounded-md border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        )}
      </div>

      {/* Simulated States */}
      {simulatedState === "loading" && <TableSkeleton rows={4} columns={7} />}

      {simulatedState === "error" && (
        <ErrorState
          title="Unable to load clients"
          message="Could not retrieve the client workspace catalog. Please check network connectivity."
          errorCode="ERR_WORKSPACE_CATALOG_SYNC"
          onRetry={() => setSimulatedState("normal")}
        />
      )}

      {simulatedState === "empty" && (
        <EmptyState
          title="No clients yet"
          description="Create your first client workspace to start managing SEO, connecting search console, and tracking rankings."
          actionText="+ Add Client"
          onAction={() => router.push("/clients/new")}
        />
      )}

      {/* Normal Content */}
      {simulatedState === "normal" && (
        <>
          {filteredClients.length === 0 ? (
            <EmptyState
              isSearchEmpty
              title="No matching clients"
              description={`No client workspaces match "${search}". Try clearing your search query.`}
              actionText="Clear Filter"
              onAction={() => setSearch("")}
            />
          ) : viewMode === "table" ? (
            /* Table View */
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                      <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                        Client
                      </th>
                      <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                        Website
                      </th>
                      <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                        Industry
                      </th>
                      <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                        Role
                      </th>
                      <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                        Integration Status
                      </th>
                      <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                        Status
                      </th>
                      <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-[11px]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredClients.map((client) => {
                      const roleDef = ROLE_DEFINITIONS[client.currentUserRole];
                      const isSetupRequired = client.status === "Setup Required";

                      return (
                        <tr
                          key={client.id}
                          className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                        >
                          {/* Client */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold text-xs border border-blue-100 dark:border-blue-900/50">
                                {client.name.charAt(0)}
                              </div>
                              <div className="flex flex-col">
                                <Link
                                  href={`/clients/${client.id}`}
                                  className="font-semibold text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400 transition-colors"
                                >
                                  {client.name}
                                </Link>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {client.primaryLocation} • {client.businessType}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Website */}
                          <td className="px-4 py-3.5">
                            <a
                              href={client.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                            >
                              <span>{client.domain}</span>
                              <ExternalLink className="h-3 w-3 text-slate-400" />
                            </a>
                          </td>

                          {/* Industry */}
                          <td className="px-4 py-3.5">
                            <span className="text-slate-700 dark:text-slate-300">
                              {client.industry}
                            </span>
                          </td>

                          {/* Role */}
                          <td className="px-4 py-3.5">
                            <Badge variant={roleDef.badgeVariant} className="text-[11px]">
                              {client.currentUserRole}
                            </Badge>
                          </td>

                          {/* Integration Status */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  client.integrationsCount.connected > 0
                                    ? "bg-emerald-500"
                                    : "bg-amber-400"
                                }`}
                              />
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {client.integrationsCount.connected} /{" "}
                                {client.integrationsCount.total} Connected
                              </span>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3.5">
                            {isSetupRequired ? (
                              <Badge variant="warning" className="text-[11px]">
                                Setup Required
                              </Badge>
                            ) : (
                              <StatusIndicator status="Active" label="Active" />
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {isSetupRequired ? (
                                <Link href="/clients/new">
                                  <Button variant="primary" size="sm" className="h-7 text-xs">
                                    Continue Setup
                                  </Button>
                                </Link>
                              ) : (
                                <>
                                  <Link href={`/dashboard?client=${client.id}`}>
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      className="h-7 text-xs"
                                    >
                                      Open
                                    </Button>
                                  </Link>
                                  <Link href={`/clients/${client.id}`}>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 text-xs"
                                    >
                                      Manage
                                    </Button>
                                  </Link>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Alternate Grid/Card View */
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredClients.map((client) => {
                const roleDef = ROLE_DEFINITIONS[client.currentUserRole];
                const isSetupRequired = client.status === "Setup Required";

                return (
                  <div
                    key={client.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 font-bold text-sm border border-blue-100 dark:border-blue-900/50">
                            {client.name.charAt(0)}
                          </div>
                          <div>
                            <Link
                              href={`/clients/${client.id}`}
                              className="font-semibold text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400 transition-colors"
                            >
                              {client.name}
                            </Link>
                            <a
                              href={client.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mt-0.5"
                            >
                              <span>{client.domain}</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                        </div>

                        {isSetupRequired ? (
                          <Badge variant="warning" className="text-[10px]">
                            Setup Required
                          </Badge>
                        ) : (
                          <StatusIndicator status="Active" label="Active" />
                        )}
                      </div>

                      {/* Workspace Meta */}
                      <div className="mt-4 grid grid-cols-2 gap-2 text-xs border-y border-slate-100 dark:border-slate-800 py-3">
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-slate-400">
                            Your Role
                          </span>
                          <div className="mt-0.5">
                            <Badge variant={roleDef.badgeVariant} className="text-[10px]">
                              {client.currentUserRole}
                            </Badge>
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-slate-400">
                            Integrations
                          </span>
                          <p className="mt-0.5 font-medium text-slate-700 dark:text-slate-300">
                            {client.integrationsCount.connected} /{" "}
                            {client.integrationsCount.total} Connected
                          </p>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded dark:bg-slate-800 dark:text-slate-400">
                          {client.industry}
                        </span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded dark:bg-slate-800 dark:text-slate-400">
                          {client.primaryLocation}
                        </span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded dark:bg-slate-800 dark:text-slate-400">
                          {client.users.length} Users
                        </span>
                      </div>
                    </div>

                    {/* Actions footer */}
                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      {isSetupRequired ? (
                        <Link href="/clients/new" className="w-full">
                          <Button
                            variant="primary"
                            size="sm"
                            className="w-full h-8 text-xs"
                            rightIcon={<ArrowRight className="h-3 w-3" />}
                          >
                            Continue Setup
                          </Button>
                        </Link>
                      ) : (
                        <>
                          <Link href={`/dashboard?client=${client.id}`} className="flex-1">
                            <Button variant="primary" size="sm" className="w-full h-8 text-xs">
                              Open
                            </Button>
                          </Link>
                          <Link href={`/clients/${client.id}`} className="flex-1">
                            <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                              Manage
                            </Button>
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
