"use client";

import * as React from "react";
import { Server, Sparkles, CheckCircle2, ShieldCheck, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { PLATFORM_SERVICES, type PlatformService } from "@/data/mock-integrations";

export function PlatformServices() {
  const [selectedService, setSelectedService] = React.useState<PlatformService | null>(null);

  return (
    <div className="space-y-3 pt-6 border-t border-slate-200/80 dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Platform Services
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-blue-200/80 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
            <ShieldCheck className="h-3 w-3" />
            Managed by BrandSure
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Shared infrastructure managed by BrandSure. No individual client API keys required.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PLATFORM_SERVICES.map((service) => (
          <div
            key={service.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/80">
                    {service.id === "gemini" ? (
                      <Sparkles className="h-4.5 w-4.5 text-purple-600 dark:text-purple-400" />
                    ) : (
                      <Server className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {service.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      {service.provider}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <span className="text-[9px]">●</span>
                  <span>{service.status}</span>
                </span>
              </div>

              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {service.description}
              </p>

              {/* Used for chips */}
              <div className="mt-3">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mb-1.5">
                  Used for:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {service.usedFor.map((use) => (
                    <span
                      key={use}
                      className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300"
                    >
                      {use}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Row with Status Action */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Managed by BrandSure
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedService(service)}
                className="gap-1.5 text-xs h-7 px-2.5"
              >
                <Activity className="h-3 w-3 text-slate-500" />
                <span>View Status</span>
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Service Status Modal */}
      {selectedService && (
        <Dialog open={!!selectedService} onOpenChange={(open) => !open && setSelectedService(null)}>
          <DialogContent title={`${selectedService.name} Service Health`}>
            <DialogHeader>
              <DialogTitle>{selectedService.name} Operational Status</DialogTitle>
              <DialogDescription>
                System health metrics and SLA telemetry monitored by BrandSure platform engineers.
              </DialogDescription>
            </DialogHeader>

            <div className="my-4 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Status</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {selectedService.status}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Uptime (30d)</p>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {selectedService.uptime}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Latency</p>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {selectedService.latency}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200/80 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Cluster Provider</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {selectedService.provider}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Last Telemetry Check</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {selectedService.lastChecked}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Authentication</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    Managed by BrandSure System
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSelectedService(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
