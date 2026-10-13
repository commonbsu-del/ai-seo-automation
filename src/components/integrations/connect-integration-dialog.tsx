"use client";

import * as React from "react";
import { Globe, BarChart3, ShoppingBag, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { ClientDataSource } from "@/data/mock-integrations";

interface ConnectIntegrationDialogProps {
  source: ClientDataSource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientName: string;
  onConnectConfirm: (source: ClientDataSource, data: { property?: string; propertyId?: string; storeDomain?: string; account?: string }) => Promise<void>;
}

export function ConnectIntegrationDialog({
  source,
  open,
  onOpenChange,
  clientName,
  onConnectConfirm,
}: ConnectIntegrationDialogProps) {
  const [propertyInput, setPropertyInput] = React.useState("");
  const [propertyIdInput, setPropertyIdInput] = React.useState("");
  const [storeDomainInput, setStoreDomainInput] = React.useState("");
  const [accountEmailInput, setAccountEmailInput] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (source) {
      setPropertyInput(source.property || "");
      setPropertyIdInput(source.propertyId || "");
      setStoreDomainInput(source.storeDomain || "");
      setAccountEmailInput(source.account || "");
      setError(null);
    }
  }, [source, open]);

  if (!source) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (source.provider === "gsc" && !propertyInput.trim()) {
      setError("Please specify a Search Console property (e.g. sc-domain:example.com or URL prefix).");
      return;
    }
    if (source.provider === "ga4" && !propertyIdInput.trim()) {
      setError("Please specify a GA4 Property ID.");
      return;
    }
    if (source.provider === "shopify" && !storeDomainInput.trim()) {
      setError("Please specify a Shopify store domain (e.g. store.myshopify.com).");
      return;
    }

    try {
      setSubmitting(true);
      await onConnectConfirm(source, {
        property: propertyInput.trim() || undefined,
        propertyId: propertyIdInput.trim() || undefined,
        storeDomain: storeDomainInput.trim() || undefined,
        account: accountEmailInput.trim() || undefined,
      });
      onOpenChange(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to connect integration");
    } finally {
      setSubmitting(false);
    }
  };

  const getProviderIcon = () => {
    switch (source.provider) {
      case "gsc":
        return <Globe className="h-5 w-5 text-blue-500" />;
      case "ga4":
        return <BarChart3 className="h-5 w-5 text-amber-500" />;
      case "shopify":
        return <ShoppingBag className="h-5 w-5 text-emerald-500" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={`Connect ${source.name}`} className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              {getProviderIcon()}
              <DialogTitle>Connect {source.name}</DialogTitle>
            </div>
            <DialogDescription>
              Configure client-scoped connection parameters for{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">{clientName}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 space-y-3.5">
            {source.provider === "gsc" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Search Console Property Identifier <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={propertyInput}
                    onChange={(e) => setPropertyInput(e.target.value)}
                    placeholder="sc-domain:example.com or https://example.com/"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    required
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Use <code className="font-mono">sc-domain:domain.com</code> for domain properties or standard URL prefix.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Google Account / Manager Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={accountEmailInput}
                    onChange={(e) => setAccountEmailInput(e.target.value)}
                    placeholder="marketing@example.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </>
            )}

            {source.provider === "ga4" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    GA4 Property ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={propertyIdInput}
                    onChange={(e) => setPropertyIdInput(e.target.value)}
                    placeholder="e.g. 541008911"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    required
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Numeric Property ID found in Google Analytics Admin &gt; Property Settings.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Property Display Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={propertyInput}
                    onChange={(e) => setPropertyInput(e.target.value)}
                    placeholder={`${clientName} Web — GA4`}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Google Account / Manager Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={accountEmailInput}
                    onChange={(e) => setAccountEmailInput(e.target.value)}
                    placeholder="marketing@example.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </>
            )}

            {source.provider === "shopify" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Shopify Store Domain <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={storeDomainInput}
                    onChange={(e) => setStoreDomainInput(e.target.value)}
                    placeholder="store.myshopify.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    required
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Canonical <code className="font-mono">.myshopify.com</code> store handle.
                  </p>
                </div>
              </>
            )}

            {error && (
              <div className="rounded-md bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="rounded-md border border-slate-200/80 bg-slate-50/70 p-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <span>
                Metadata is strictly client-isolated. Provider credentials and OAuth tokens are stored in the server-side credential vault and never exposed to browser state.
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting}
            >
              {submitting ? "Connecting..." : source.provider === "shopify" ? "Connect Shopify Store" : "Connect Integration"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
