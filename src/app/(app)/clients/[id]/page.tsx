"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ExternalLink,
  PlugZap,
  Users,
  Sliders,
  ArrowRight,
  TrendingUp,
  Globe,
  Tag,
  Building2,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { ClientTabsNav } from "@/components/clients/client-tabs-nav";
import { getClientById, ROLE_DEFINITIONS } from "@/data/mock-clients";

export default function ClientDetailPage() {
  const params = useParams();
  const clientId = (params?.id as string) || "wexley";
  const client = getClientById(clientId);
  const roleDef = ROLE_DEFINITIONS[client.currentUserRole];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <PageHeader
        title={client.name}
        description={`Workspace profile, SEO setup metrics, and live integration status.`}
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "Clients", href: "/clients" },
          { label: client.name },
        ]}
        badge={
          <div className="flex items-center gap-1.5">
            {client.status === "Setup Required" ? (
              <Badge variant="warning">Setup Required</Badge>
            ) : (
              <StatusIndicator status="Active" label="Active Workspace" />
            )}
            <Badge variant={roleDef.badgeVariant}>{client.currentUserRole}</Badge>
          </div>
        }
        primaryAction={
          <Link href={`/dashboard?client=${client.id}`}>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Open Dashboard
            </Button>
          </Link>
        }
        secondaryActions={
          <Link href={`/clients/${client.id}/settings`}>
            <Button variant="outline" size="sm">
              Edit Client
            </Button>
          </Link>
        }
      />

      {/* Subnavigation Tabs */}
      <ClientTabsNav
        clientId={client.id}
        clientName={client.name}
        websiteUrl={client.websiteUrl}
      />

      {/* 4 Setup Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Integrations */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Integrations
            </span>
            <PlugZap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {client.integrationsCount.connected} / {client.integrationsCount.total}
            </span>
            <span className="text-xs text-slate-500">Connected</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            {client.integrationsCount.connected === 3
              ? "All data sources active"
              : "Action required on connectors"}
          </p>
        </div>

        {/* Users */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Authorized Users
            </span>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {client.users.length}
            </span>
            <span className="text-xs text-slate-500">Members</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            {client.users.filter((u) => u.status === "Active").length} active,{" "}
            {client.users.filter((u) => u.status === "Pending Invitation").length} pending
          </p>
        </div>

        {/* SEO Setup */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              SEO Setup
            </span>
            <Sliders className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {client.status === "Setup Required" ? "Incomplete" : "Complete"}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 font-mono">
            {client.primaryMarket} • {client.primaryLocation}
          </p>
        </div>

        {/* Status */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Monitoring Status
            </span>
            <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {client.status}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Rank polling {client.rankTrackingFrequency.toLowerCase()}
          </p>
        </div>
      </div>

      {/* Main Content Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Client Information
              </h2>
            </div>
            <Link
              href={`/clients/${client.id}/settings`}
              className="text-xs text-blue-600 hover:underline"
            >
              Edit Settings
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 text-[11px]">Client Name</span>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {client.name}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Website</span>
              <p className="mt-0.5">
                <a
                  href={client.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>{client.domain}</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Industry</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.industry}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Country</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.country}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Primary Market</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.primaryMarket}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Primary Location</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.primaryLocation}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Timezone</span>
              <p className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                {client.timezone}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Workspace Created</span>
              <p className="text-slate-800 dark:text-slate-200 mt-0.5">{client.createdAt}</p>
            </div>
          </div>
        </div>

        {/* SEO Parameters & Taxonomy */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                SEO Parameters & Taxonomy
              </h2>
            </div>
            <Link
              href={`/clients/${client.id}/settings`}
              className="text-xs text-blue-600 hover:underline"
            >
              Configure
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 text-[11px]">Primary Target Domain</span>
              <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {client.domain}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Business Type</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.businessType}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Search Engine Language</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.language}
              </p>
            </div>

            <div>
              <span className="text-slate-400 text-[11px]">Rank Tracking Frequency</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {client.rankTrackingFrequency} SERP Polling
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 text-[11px] uppercase font-semibold">
              Priority Categories ({client.priorityCategories.length})
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {client.priorityCategories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Tag className="h-2.5 w-2.5 text-slate-400" />
                  <span>{cat}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Nav Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <Link
          href={`/clients/${client.id}/users`}
          className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Team Access
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Manage {client.users.length} members with client admin & agency permissions.
          </p>
        </Link>

        <Link
          href={`/clients/${client.id}/integrations`}
          className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PlugZap className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Integrations
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            GSC domain property, GA4 stream ID, and Shopify store sync connectors.
          </p>
        </Link>

        <Link
          href={`/clients/${client.id}/settings`}
          className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                SEO Settings
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Rank polling schedules, geo locations, and automated reporting formats.
          </p>
        </Link>
      </div>
    </div>
  );
}
