import * as React from "react";
import type { Metadata } from "next";
import { KeywordsPageContent } from "@/components/keywords/keywords-page";

export const metadata: Metadata = {
  title: "Keywords | BrandSure SEO",
  description:
    "Keyword universe discovery, intent clusters, competitive search difficulty, and ranking intelligence.",
};

import { getCurrentClient } from "@/lib/auth/client-access";
import { getClientKeywords } from "@/lib/data/keywords";

export default async function KeywordsPage() {
  const activeClient = await getCurrentClient();
  const { data: initialKeywords, kpis: initialKpis } = activeClient
    ? await getClientKeywords(activeClient.id, { pageSize: 100 })
    : { data: [], kpis: undefined };

  return (
    <React.Suspense
      fallback={
        <div className="w-full space-y-6 animate-pulse">
          <div className="h-10 w-64 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
          <div className="h-10 w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-96 w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      }
    >
      <KeywordsPageContent initialKeywords={initialKeywords} initialKpis={initialKpis} />
    </React.Suspense>
  );
}
