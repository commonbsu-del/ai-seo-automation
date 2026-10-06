import * as React from "react";
import type { Metadata } from "next";
import { getCurrentClient } from "@/lib/auth/client-access";
import { getDashboardData } from "@/lib/data/dashboard";
import { DashboardContent } from "@/components/dashboard/dashboard-page";
import { CardSkeleton } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Dashboard | BrandSure SEO",
  description: "Monitor organic performance, rankings, opportunities, product SEO and competitor activity.",
};

export default async function DashboardPage() {
  const activeClient = await getCurrentClient();
  const initialData = activeClient
    ? await getDashboardData(activeClient.id, activeClient.name)
    : undefined;

  return (
    <React.Suspense
      fallback={
        <div className="space-y-6 pb-16 animate-pulse">
          <CardSkeleton className="h-20" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          <CardSkeleton className="h-80" />
        </div>
      }
    >
      <DashboardContent initialData={initialData} />
    </React.Suspense>
  );
}
