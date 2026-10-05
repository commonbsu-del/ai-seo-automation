"use client";

import * as React from "react";
import { AlertTriangle, Archive, PowerOff, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import type { ClientProfileSettings } from "@/data/mock-settings";
import { useToast } from "@/components/ui/toast";

interface ClientSettingsTabProps {
  clientName: string;
  data: ClientProfileSettings;
  onChange: (updated: ClientProfileSettings) => void;
}

export function ClientSettingsTab({
  clientName,
  data,
  onChange,
}: ClientSettingsTabProps) {
  const { showToast } = useToast();
  const [deactivateModalOpen, setDeactivateModalOpen] = React.useState(false);
  const [archiveModalOpen, setArchiveModalOpen] = React.useState(false);

  const handleDeactivate = () => {
    onChange({ ...data, status: "Deactivated" });
    setDeactivateModalOpen(false);
    showToast({
      title: "Workspace Deactivated",
      description: `${clientName} has been deactivated. Access is suspended.`,
      type: "info",
    });
  };

  const handleArchive = () => {
    setArchiveModalOpen(false);
    showToast({
      title: "Workspace Archived",
      description: `${clientName} moved to read-only archive status.`,
      type: "info",
    });
  };

  return (
    <div className="space-y-6">
      {/* Workspace Information Card */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Workspace Profile & Account Status
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            System metadata and high-level health information for this client workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800/80 dark:bg-slate-850">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Client Status</span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className={`inline-block h-2 w-2 rounded-full ${data.status === "Active" ? "bg-emerald-500" : "bg-slate-400"}`} />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {data.status}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800/80 dark:bg-slate-850">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Industry</span>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {data.industry}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800/80 dark:bg-slate-850">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Country</span>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {data.country}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800/80 dark:bg-slate-850">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Website</span>
            <p className="mt-1 text-sm font-semibold font-mono text-slate-900 dark:text-slate-100">
              {data.website}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800/80 dark:bg-slate-850">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Workspace Created</span>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {data.createdAt}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800/80 dark:bg-slate-850">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Workspace Setup</span>
            <div className="mt-1 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
              <CheckCircle2 className="h-4 w-4" />
              <span>{data.workspaceSetup}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-rose-200/90 bg-rose-50/30 p-6 dark:border-rose-950/60 dark:bg-rose-950/10 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400" />
          <h2 className="text-sm font-bold text-rose-900 dark:text-rose-200">
            Danger Zone
          </h2>
        </div>
        <p className="text-xs text-rose-800/80 dark:text-rose-300/80 leading-relaxed">
          Destructive workspace operations require explicit confirmation. Actions taken here immediately impact team login permissions and scheduled data crawlers.
        </p>

        <div className="rounded-lg border border-rose-200/80 divide-y divide-rose-200/70 bg-white dark:border-rose-900/50 dark:divide-rose-900/40 dark:bg-slate-900">
          {/* Deactivate Option */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Deactivate Client
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Suspend access for all assigned users. Rank tracking and automated scheduled syncs will be paused.
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setDeactivateModalOpen(true)}
              className="gap-1.5 shrink-0 self-start sm:self-auto"
            >
              <PowerOff className="h-3.5 w-3.5" />
              <span>Deactivate Client</span>
            </Button>
          </div>

          {/* Archive Option */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Archive Workspace
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Set workspace to read-only mode. Historical reports and SERP records remain accessible in archive.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setArchiveModalOpen(true)}
              className="gap-1.5 shrink-0 self-start sm:self-auto text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Archive Workspace</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Deactivate Confirmation Modal */}
      <Dialog open={deactivateModalOpen} onOpenChange={setDeactivateModalOpen}>
        <DialogContent title={`Deactivate ${clientName}?`}>
          <DialogHeader>
            <DialogTitle>Deactivate {clientName}?</DialogTitle>
            <DialogDescription>
              Users will no longer be able to access the workspace until it is reactivated. No real data will be changed in UI Phase 12.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 rounded-lg border border-amber-200/80 bg-amber-50/70 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-semibold">Reversible Action</p>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  Agency administrators can reactivate this client workspace at any time from the client portfolio overview.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeactivateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeactivate}
            >
              Deactivate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Archive Confirmation Modal */}
      <Dialog open={archiveModalOpen} onOpenChange={setArchiveModalOpen}>
        <DialogContent title={`Archive ${clientName}?`}>
          <DialogHeader>
            <DialogTitle>Archive Workspace {clientName}?</DialogTitle>
            <DialogDescription>
              This will transition the workspace into read-only archive mode. No real data will be changed in UI Phase 12.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setArchiveModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleArchive}
            >
              Archive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
