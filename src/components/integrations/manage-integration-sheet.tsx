"use client";

import * as React from "react";
import {
  RefreshCw,
  Unlink,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { IntegrationStatusBadge } from "./integration-status";
import type { ClientDataSource } from "@/data/mock-integrations";

interface ManageIntegrationSheetProps {
  source: ClientDataSource | null;
  open: boolean;
  onClose: () => void;
  clientName: string;
  onSyncNow: (source: ClientDataSource) => void;
  onDisconnectConfirm: (source: ClientDataSource) => void;
  onChangeProperty: (source: ClientDataSource) => void;
  onReconnect: (source: ClientDataSource) => void;
  isSyncing?: boolean;
}

export function ManageIntegrationSheet({
  source,
  open,
  onClose,
  clientName,
  onSyncNow,
  onDisconnectConfirm,
  onChangeProperty,
  onReconnect,
  isSyncing = false,
}: ManageIntegrationSheetProps) {
  const [disconnectModalOpen, setDisconnectModalOpen] = React.useState(false);
  const [showPropertySelect, setShowPropertySelect] = React.useState(false);
  const [selectedProperty, setSelectedProperty] = React.useState(source?.property || "");

  React.useEffect(() => {
    if (source?.property) {
      setSelectedProperty(source.property);
    }
  }, [source]);

  if (!source) return null;

  const handleDisconnectClick = () => {
    setDisconnectModalOpen(true);
  };

  const handleConfirmDisconnect = () => {
    setDisconnectModalOpen(false);
    onDisconnectConfirm(source);
    onClose();
  };

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        title={source.name}
        description={`Manage connection parameters and synchronization for ${clientName}`}
        className="sm:max-w-lg"
      >
        <div className="flex flex-col justify-between h-full space-y-6">
          <div className="space-y-6">
            {/* Status overview strip */}
            <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Current Status</p>
                <div className="mt-1">
                  <IntegrationStatusBadge status={isSyncing ? "Syncing" : source.status} />
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Last Synced</p>
                <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {source.lastSync || "Not synced"}
                </p>
              </div>
            </div>

            {/* Account & Details list */}
            <div className="rounded-xl border border-slate-200/80 divide-y divide-slate-100 bg-white dark:border-slate-800 dark:divide-slate-800 dark:bg-slate-900">
              {source.account && (
                <div className="p-3.5 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Connected Account</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {source.account}
                  </span>
                </div>
              )}

              {source.property && (
                <div className="p-3.5 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Property / Resource</span>
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200 text-[11px]">
                    {source.property}
                  </span>
                </div>
              )}

              {source.storeDomain && (
                <div className="p-3.5 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Shopify Store</span>
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200 text-[11px]">
                    {source.storeDomain}
                  </span>
                </div>
              )}

              {source.productsCount !== undefined && (
                <div className="p-3.5 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Synced Products</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {source.productsCount} catalog items
                  </span>
                </div>
              )}

              <div className="p-3.5 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">First Connected</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {source.connectedAt || "12 Sep 2026"}
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Last Successful Sync</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {source.lastSuccessfulSync || "Today 10:30 AM"}
                </span>
              </div>
            </div>

            {/* Change property mock box if toggled */}
            {showPropertySelect && (
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3.5 space-y-2 dark:border-blue-900/60 dark:bg-blue-950/30">
                <label className="text-xs font-semibold text-blue-950 dark:text-blue-200">
                  Select Associated Property
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedProperty}
                    onChange={(e) => setSelectedProperty(e.target.value)}
                    className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value={source.property}>{source.property}</option>
                    <option value={`sc-domain:${clientName.toLowerCase()}.org`}>
                      sc-domain:{clientName.toLowerCase()}.org (Staging)
                    </option>
                    <option value={`https://${clientName.toLowerCase()}.in/`}>
                      https://{clientName.toLowerCase()}.in/ (URL prefix)
                    </option>
                  </select>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      onChangeProperty({ ...source, property: selectedProperty });
                      setShowPropertySelect(false);
                    }}
                  >
                    Apply
                  </Button>
                </div>
              </div>
            )}

            {/* Security notice */}
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                Security & Data Access
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                BrandSure accesses read-only performance indexes and verified catalog handles. No authentication tokens or secret keys are exposed.
              </p>
            </div>
          </div>

          {/* Action buttons stack */}
          <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSyncNow(source)}
                disabled={isSyncing}
                className="gap-1.5 justify-center"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-blue-600" : ""}`} />
                <span>{isSyncing ? "Syncing..." : "Sync Now"}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPropertySelect(!showPropertySelect)}
                className="gap-1.5 justify-center"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                <span>Change Property</span>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onReconnect(source)}
                className="gap-1.5 justify-center text-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5 text-blue-500" />
                <span>Reconnect</span>
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={handleDisconnectClick}
                className="gap-1.5 justify-center"
              >
                <Unlink className="h-3.5 w-3.5" />
                <span>Disconnect</span>
              </Button>
            </div>
          </div>
        </div>
      </Drawer>

      {/* Disconnect Confirmation Modal */}
      <Dialog open={disconnectModalOpen} onOpenChange={setDisconnectModalOpen}>
        <DialogContent title={`Disconnect ${source.name}?`}>
          <DialogHeader>
            <DialogTitle>Disconnect {source.name}?</DialogTitle>
            <DialogDescription>
              This will remove access to this data source for{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">{clientName}</span>.
              No real connection will be changed during UI Phase 12.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 rounded-lg border border-amber-200/80 bg-amber-50/70 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-semibold">Impact on Reports & Rankings</p>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  Automatic data refresh for keywords, CTR impressions, and product sync will be paused until this integration is re-established.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDisconnectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleConfirmDisconnect}
            >
              Disconnect
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
