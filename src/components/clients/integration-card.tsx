"use client";

import * as React from "react";
import {
  Search,
  BarChart2,
  ShoppingBag,
  RotateCw,
  AlertTriangle,
  AlertCircle,
  Clock,
  Settings2,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import type { ClientIntegration } from "@/data/mock-clients";

export interface IntegrationCardProps {
  integration: ClientIntegration;
  onConnect?: (integration: ClientIntegration) => void;
  onManage?: (integration: ClientIntegration) => void;
  onReconnect?: (integration: ClientIntegration) => void;
  onRetry?: (integration: ClientIntegration) => void;
  className?: string;
}

export const IntegrationCard: React.FC<IntegrationCardProps> = ({
  integration,
  onConnect,
  onManage,
  onReconnect,
  onRetry,
  className,
}) => {
  const getProviderIcon = () => {
    switch (integration.provider) {
      case "gsc":
        return (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
            <Search className="h-5 w-5" />
          </div>
        );
      case "ga4":
        return (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
            <BarChart2 className="h-5 w-5" />
          </div>
        );
      case "shopify":
        return (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
            <ShoppingBag className="h-5 w-5" />
          </div>
        );
      default:
        return (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Settings2 className="h-5 w-5" />
          </div>
        );
    }
  };

  const renderStatusBadge = () => {
    switch (integration.status) {
      case "Connected":
        return <StatusIndicator status="Connected" label="Connected" />;
      case "Connecting":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-transparent">
            <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
            <span>Connecting</span>
          </span>
        );
      case "Action Required":
        return (
          <Badge variant="warning" className="gap-1">
            <AlertTriangle className="h-3 w-3 text-amber-600" />
            <span>Action Required</span>
          </Badge>
        );
      case "Error":
        return (
          <Badge variant="danger" className="gap-1">
            <AlertCircle className="h-3 w-3 text-red-600" />
            <span>Error</span>
          </Badge>
        );
      case "Not Connected":
      default:
        return <StatusIndicator status="Disconnected" label="Not Connected" />;
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900",
        integration.status === "Action Required" && "border-amber-200/80 bg-amber-50/10 dark:border-amber-900/40",
        integration.status === "Error" && "border-red-200/80 bg-red-50/10 dark:border-red-900/40",
        className
      )}
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {getProviderIcon()}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {integration.name}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                {integration.description}
              </p>
            </div>
          </div>
          <div>{renderStatusBadge()}</div>
        </div>

        {/* Integration Details / Context */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          {integration.status === "Connected" && (
            <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
              {integration.property && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Property:</span>
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate max-w-[190px]">
                    {integration.property}
                  </span>
                </div>
              )}
              {integration.propertyId && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Property ID:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {integration.propertyId}
                  </span>
                </div>
              )}
              {integration.storeDomain && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Store Domain:</span>
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate max-w-[190px]">
                    {integration.storeDomain}
                  </span>
                </div>
              )}
              {integration.account && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Account:</span>
                  <span className="font-mono text-slate-600 dark:text-slate-400 truncate max-w-[190px]">
                    {integration.account}
                  </span>
                </div>
              )}
              {integration.lastSync && (
                <div className="flex items-center justify-between text-[11px] pt-1 text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Last sync:</span>
                  </span>
                  <span>{integration.lastSync}</span>
                </div>
              )}
            </div>
          )}

          {integration.status === "Action Required" && (
            <div className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/60 dark:border-amber-900/60">
              <p className="font-medium text-[11px]">
                {integration.errorMessage || "OAuth token expired or access revoked."}
              </p>
              <p className="text-[10px] text-amber-700/80 dark:text-amber-400 mt-0.5">
                Re-authenticate this account to resume automated SERP sync.
              </p>
            </div>
          )}

          {integration.status === "Error" && (
            <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-300 border border-red-200/60 dark:border-red-900/60">
              <p className="font-medium text-[11px]">
                {integration.errorMessage || "Unable to sync store catalog."}
              </p>
              <p className="text-[10px] text-red-700/80 dark:text-red-400 mt-0.5">
                Endpoint timeout. Verify store availability and retry.
              </p>
            </div>
          )}

          {integration.status === "Not Connected" && (
            <div className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <p className="text-[11px]">
                Not connected for this client. Connect to start aggregating rank & traffic intelligence.
              </p>
            </div>
          )}

          {integration.status === "Connecting" && (
            <div className="rounded-lg bg-blue-50/60 p-2.5 text-xs text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">
              <p className="text-[11px] flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Verifying credentials and requesting property list...</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
        {integration.status === "Connected" && (
          <>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => onManage?.(integration)}
            >
              Manage
            </Button>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-slate-500"
                onClick={() => onReconnect?.(integration)}
                leftIcon={<RotateCw className="h-3 w-3" />}
              >
                Reconnect
              </Button>
            </div>
          </>
        )}

        {integration.status === "Action Required" && (
          <Button
            variant="primary"
            size="sm"
            className="w-full h-8 text-xs bg-amber-600 hover:bg-amber-700"
            onClick={() => onReconnect?.(integration)}
          >
            Reconnect Account
          </Button>
        )}

        {integration.status === "Error" && (
          <Button
            variant="outline"
            size="sm"
            className="w-full h-8 text-xs border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
            onClick={() => onRetry?.(integration)}
            leftIcon={<RotateCw className="h-3.5 w-3.5 text-red-600" />}
          >
            Retry Connection
          </Button>
        )}

        {integration.status === "Not Connected" && (
          <Button
            variant="primary"
            size="sm"
            className="w-full h-8 text-xs"
            onClick={() => onConnect?.(integration)}
          >
            Connect {integration.name}
          </Button>
        )}

        {integration.status === "Connecting" && (
          <Button variant="secondary" size="sm" disabled className="w-full h-8 text-xs">
            Connecting...
          </Button>
        )}
      </div>
    </div>
  );
};
