"use client";

import * as React from "react";
import {
  Globe,
  BarChart3,
  ShoppingBag,
  RefreshCw,
  Settings,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { IntegrationStatusBadge } from "./integration-status";
import type { ClientDataSource } from "@/data/mock-integrations";

interface IntegrationCardProps {
  source: ClientDataSource;
  onSync: (source: ClientDataSource) => void;
  onManage: (source: ClientDataSource) => void;
  onConnect: (source: ClientDataSource) => void;
  onReconnect: (source: ClientDataSource) => void;
  isSyncing?: boolean;
}

export function IntegrationCard({
  source,
  onSync,
  onManage,
  onConnect,
  onReconnect,
  isSyncing = false,
}: IntegrationCardProps) {
  const getProviderIcon = () => {
    switch (source.provider) {
      case "gsc":
        return <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      case "ga4":
        return <BarChart3 className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
      case "shopify":
        return <ShoppingBag className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  const isCurrentSyncing = isSyncing || source.status === "Syncing";

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/80">
              {getProviderIcon()}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {source.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                {source.subtitle}
              </p>
            </div>
          </div>
          <IntegrationStatusBadge status={isCurrentSyncing ? "Syncing" : source.status} size="sm" />
        </div>

        {/* Content Body Based on State */}
        {source.status === "Disconnected" ? (
          <div className="my-5 rounded-lg border border-dashed border-slate-800 bg-[#0B1220]/60 p-4 text-center dark:border-slate-800 dark:bg-[#0B1220]/60">
            <p className="text-xs font-medium text-slate-300 dark:text-slate-300">
              Not connected
            </p>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-400">
              Connect {source.name} to import search performance and analytics data.
            </p>
          </div>
        ) : (
          <div className="my-4 space-y-2.5">
            {/* Warning / Error box if applicable */}
            {(source.status === "Action Required" || source.status === "Error") && (
              <div
                className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${
                  source.status === "Error"
                    ? "border border-rose-900/60 bg-rose-950/40 text-rose-300 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                    : "border border-amber-900/60 bg-amber-950/40 text-amber-300 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
                }`}
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">
                    {source.status === "Error" ? "Sync Error: " : "Action Required: "}
                  </span>
                  <span>{source.statusMessage || (source.status === "Error" ? "Unable to refresh data." : "Authorization has expired.")}</span>
                </div>
              </div>
            )}

            {/* Syncing indicator info */}
            {isCurrentSyncing && (
              <div className="rounded-lg border border-blue-900/60 bg-blue-950/40 p-2.5 text-xs text-blue-300 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                <p className="font-semibold flex items-center gap-1.5">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Syncing data in progress...
                </p>
                <p className="mt-0.5 text-[11px] text-blue-400 dark:text-blue-400">
                  {source.provider === "shopify"
                    ? "Updating product catalog and handles."
                    : "Refreshing queries and impressions."}
                </p>
              </div>
            )}

            {/* Metadata Fields - Dark Inset Information Panel */}
            <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3 space-y-2 dark:border-slate-800 dark:bg-[#0B1220]">
              {source.property && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-normal">Property</span>
                  <span className="font-medium text-slate-100 font-mono text-[11px] truncate max-w-[190px]" title={source.property}>
                    {source.property}
                  </span>
                </div>
              )}

              {source.provider === "gsc" && source.property && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-normal">Property Type</span>
                  <span className="font-medium text-slate-100 text-[11px]">
                    {source.propertyType === "url_prefix" || source.property.startsWith("http")
                      ? "URL Prefix"
                      : "Domain"}
                  </span>
                </div>
              )}

              {source.storeDomain && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-normal">Store</span>
                  <span className="font-medium text-slate-100 font-mono text-[11px] truncate max-w-[190px]" title={source.storeDomain}>
                    {source.storeDomain}
                  </span>
                </div>
              )}

              {source.propertyId && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-normal">Property ID</span>
                  <span className="font-medium text-slate-100 font-mono text-[11px]">
                    {source.propertyId}
                  </span>
                </div>
              )}

              {source.productsCount !== undefined && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-normal">Products</span>
                  <span className="font-medium text-slate-100">
                    {source.productsCount} items
                  </span>
                </div>
              )}

              {source.account && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-normal">Account</span>
                  <span className="font-medium text-slate-100 truncate max-w-[190px]" title={source.account}>
                    {source.account}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800 dark:border-slate-800">
                <span className="text-slate-400 font-normal">Last sync</span>
                <span className="text-slate-100 font-medium">
                  {source.lastSync || "Not synced"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 dark:border-slate-800">
        {source.status === "Disconnected" ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onConnect(source)}
            className="w-full sm:w-auto"
          >
            Connect
          </Button>
        ) : source.status === "Action Required" ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onManage(source)}
            >
              Manage
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onReconnect(source)}
            >
              Reconnect
            </Button>
          </>
        ) : source.status === "Error" ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onManage(source)}
            >
              Manage
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSync(source)}
              disabled={isCurrentSyncing}
              className="gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isCurrentSyncing ? "animate-spin text-blue-600" : ""}`} />
              <span>{isCurrentSyncing ? "Syncing..." : "Sync"}</span>
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onManage(source)}
              className="gap-1.5"
            >
              <Settings className="h-3.5 w-3.5 text-slate-400" />
              <span>Manage</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSync(source)}
              disabled={isCurrentSyncing}
              className="gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isCurrentSyncing ? "animate-spin text-blue-600" : ""}`} />
              <span>{isCurrentSyncing ? "Syncing..." : "Sync"}</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
