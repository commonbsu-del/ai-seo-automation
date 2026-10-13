"use client";

import * as React from "react";
import { CheckCircle2, RefreshCw, Clock, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { ClientDataSource } from "@/data/mock-integrations";

interface SyncAllDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientName: string;
  clientId: string;
  sources: ClientDataSource[];
  onComplete?: () => void;
}

type SyncStepState = "waiting" | "syncing" | "synced" | "error" | "skipped";

export function SyncAllDialog({
  open,
  onOpenChange,
  clientName,
  clientId,
  sources,
  onComplete,
}: SyncAllDialogProps) {
  const [stepStates, setStepStates] = React.useState<Record<string, SyncStepState>>({});
  const [inProgress, setInProgress] = React.useState(false);
  const [isDone, setIsDone] = React.useState(false);

  const connectedSources = React.useMemo(() => {
    return sources.filter((s) => s.status === "Connected");
  }, [sources]);

  React.useEffect(() => {
    if (!open) {
      setStepStates({});
      setInProgress(false);
      setIsDone(false);
      return;
    }

    let isMounted = true;

    async function runSyncAll() {
      setInProgress(true);
      const initial: Record<string, SyncStepState> = {};
      sources.forEach((s) => {
        initial[s.id] = s.status === "Connected" ? "waiting" : "skipped";
      });
      setStepStates(initial);

      for (const source of sources) {
        if (!isMounted) break;
        if (source.status !== "Connected") continue;

        setStepStates((prev) => ({ ...prev, [source.id]: "syncing" }));

        try {
          const res = await fetch("/api/seo/integrations/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ client_id: clientId, provider: source.provider }),
          });

          if (!res.ok) {
            setStepStates((prev) => ({ ...prev, [source.id]: "error" }));
          } else {
            setStepStates((prev) => ({ ...prev, [source.id]: "synced" }));
          }
        } catch {
          setStepStates((prev) => ({ ...prev, [source.id]: "error" }));
        }
      }

      if (isMounted) {
        setInProgress(false);
        setIsDone(true);
        onComplete?.();
      }
    }

    runSyncAll();

    return () => {
      isMounted = false;
    };
  }, [open, clientId, sources, onComplete]);

  const getStatusIcon = (state: SyncStepState) => {
    switch (state) {
      case "synced":
        return <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case "syncing":
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-rose-500" />;
      case "skipped":
        return <span className="text-[10px] text-slate-400">Disconnected</span>;
      case "waiting":
      default:
        return <Clock className="h-4 w-4 text-slate-300 dark:text-slate-600" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Synchronizing Active Integrations" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Synchronizing Data Sources</DialogTitle>
          <DialogDescription>
            Refreshing real search indexes, analytics traffic, and product records for{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">{clientName}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="my-4 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/50 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/40">
          {sources.map((source) => {
            const state = stepStates[source.id] || (source.status === "Connected" ? "waiting" : "skipped");
            return (
              <div key={source.id} className="flex items-center justify-between p-3 text-xs">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">{source.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {source.status === "Connected" ? source.property || source.storeDomain || "Active connection" : "Not connected"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">{getStatusIcon(state)}</div>
              </div>
            );
          })}
        </div>

        <DialogFooter>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={inProgress}
          >
            {isDone ? "Done" : inProgress ? "Syncing..." : "Close"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
