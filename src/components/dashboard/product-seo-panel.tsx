"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, PlugZap } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ProductSeoSummary } from "@/data/mock-dashboard";
import { cn } from "@/lib/utils";

export interface ProductSeoPanelProps {
  data: ProductSeoSummary;
  clientId: string;
  className?: string;
}

export const ProductSeoPanel: React.FC<ProductSeoPanelProps> = ({
  data,
  clientId,
  className,
}) => {
  if (!data.hasShopifyConnected) {
    return (
      <Card className={cn("w-full flex flex-col justify-between", className)}>
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
            Product SEO Health
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            E-commerce catalog SEO metadata, ALT tags, and structured schema.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 pb-6 text-center space-y-3">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40">
            <PlugZap className="h-5 w-5" />
          </div>
          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            No Product Data Available
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Connect Shopify or import products to start monitoring catalog SEO health, broken canonicals, and image ALT tags.
          </p>
          <div className="pt-2">
            <Link href={`/clients/${clientId}/integrations`}>
              <Button variant="outline" size="sm" className="text-xs">
                Manage Integrations
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const healthyPct = data.totalProducts > 0 ? Math.round((data.healthy / data.totalProducts) * 100) : 0;
  const attentionPct = data.totalProducts > 0 ? Math.round((data.needsAttention / data.totalProducts) * 100) : 0;
  const criticalPct = data.totalProducts > 0 ? Math.round((data.critical / data.totalProducts) * 100) : 0;

  return (
    <Card className={cn("w-full flex flex-col justify-between", className)}>
      <CardHeader className="flex flex-row items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
              Product SEO
            </CardTitle>
            <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {data.totalProducts} Catalog Items
            </span>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-0.5">
            E-commerce catalog SEO metadata completeness and optimization queue.
          </CardDescription>
        </div>

        <Link href="/products">
          <Button variant="outline" size="sm" className="h-7 text-xs" rightIcon={<ArrowRight className="h-3 w-3" />}>
            View Products
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Compact Metadata Ratio Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">
              Catalog Metadata Breakdown
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-emerald-600 font-medium">Metadata Complete: {healthyPct}%</span>
              <span className="text-amber-600 font-medium">Needs Metadata: {attentionPct}%</span>
              <span className="text-red-600 font-medium">Critical: {criticalPct}%</span>
            </div>
          </div>

          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="bg-emerald-500 transition-all"
              style={{ width: `${healthyPct}%` }}
              title={`Metadata Complete: ${data.healthy}`}
            />
            <div
              className="bg-amber-500 transition-all"
              style={{ width: `${attentionPct}%` }}
              title={`Needs Metadata: ${data.needsAttention}`}
            />
            <div
              className="bg-red-500 transition-all"
              style={{ width: `${criticalPct}%` }}
              title={`Missing Title & Description: ${data.critical}`}
            />
          </div>
        </div>

        {/* Urgent Products List */}
        <div className="space-y-2 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Urgent Metadata Actions
          </span>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            {data.urgentProducts.map((prod) => (
              <div
                key={prod.id}
                className="p-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {prod.name}
                    </span>
                    <Badge
                      variant={prod.severity === "High" ? "danger" : "warning"}
                      className="text-[9px] px-1.5 py-0"
                    >
                      {prod.issuesCount} Issues
                    </Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {prod.primaryIssue}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block leading-tight">Score</span>
                    <span
                      className={cn(
                        "font-mono font-bold text-xs",
                        prod.healthScore >= 80
                          ? "text-emerald-600"
                          : prod.healthScore >= 70
                          ? "text-amber-600"
                          : "text-red-600"
                      )}
                    >
                      {prod.healthScore}/100
                    </span>
                  </div>

                  <Link href="/products">
                    <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px]">
                      View
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
