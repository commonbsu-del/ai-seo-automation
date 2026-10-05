"use client";

import * as React from "react";
import { CheckCircle2, RefreshCw, Clock, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface SyncAllDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientName: string;
  onComplete?: () => void;
}

type SyncStepState = "waiting" | "syncing" | "synced";

export function SyncAllDialog({
  open,
  onOpenChange,
  clientName,
  onComplete,
}: SyncAllDialogProps) {
  const [gscState, setGscState] = React.useState<SyncStepState>("syncing");
  const [ga4State, setGa4State] = React.useState<SyncStepState>("waiting");
  const [shopifyState, setShopifyState] = React.useState<SyncStepState>("waiting");
  const [isDone, setIsDone] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      // Reset states when closed
      setGscState("syncing");
      setGa4State("waiting");
      setShopifyState("waiting");
      setIsDone(false);
      return;
    }

    // Step 1: GSC completes, GA4 starts
    const timer1 = setTimeout(() => {
      setGscState("synced");
      setGa4State("syncing");
    }, 900);

    // Step 2: GA4 completes, Shopify starts
    const timer2 = setTimeout(() => {
      setGa4State("synced");
      setShopifyState("syncing");
    }, 1800);

    // Step 3: Shopify completes, All Done!
    const timer3 = setTimeout(() => {
      setShopifyState("synced");
      setIsDone(true);
      onComplete?.();
    }, 2700);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [open, onComplete]);

  const renderStepIcon = (state: SyncStepState) => {
    switch (state) {
      case "synced":
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "syncing":
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />;
      case "waiting":
      default:
        return <Clock className="h-4 w-4 text-slate-400" />;
    }
  };

  const renderStepBadge = (state: SyncStepState) => {
    switch (state) {
      case "synced":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            ✓ Synced
          </span>
        );
      case "syncing":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
            ● Syncing...
          </span>
        );
      case "waiting":
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            ○ Waiting
          </span>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={`Sync All Data Sources for ${clientName}`}>
        <DialogHeader>
          <DialogTitle>Syncing Client Data Sources</DialogTitle>
          <DialogDescription>
            Refreshing real-time SEO signals and metrics for{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">{clientName}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="my-5 rounded-xl border border-slate-200/90 divide-y divide-slate-100 bg-white p-2 shadow-2xs dark:border-slate-800 dark:divide-slate-800 dark:bg-slate-900">
          {/* Step 1: GSC */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-3">
              {renderStepIcon(gscState)}
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Google Search Console
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Search impressions, position indices & query clicks
                </p>
              </div>
            </div>
            {renderStepBadge(gscState)}
          </div>

          {/* Step 2: GA4 */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-3">
              {renderStepIcon(ga4State)}
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Google Analytics 4
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Traffic sources, organic conversion attribution & user retention
                </p>
              </div>
            </div>
            {renderStepBadge(ga4State)}
          </div>

          {/* Step 3: Shopify */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-3">
              {renderStepIcon(shopifyState)}
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Shopify Store
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Product titles, canonical handles & collection sitemaps
                </p>
              </div>
            </div>
            {renderStepBadge(shopifyState)}
          </div>
        </div>

        {isDone ? (
          <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/80 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold">All available data sources synced successfully.</span>
            </div>
          </div>
        ) : (
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Please wait while BrandSure polls provider endpoints...
          </p>
        )}

        <DialogFooter>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={!isDone}
          >
            {isDone ? "Done" : "Syncing..."}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
