import * as React from "react";
import { Suspense } from "react";
import { IntegrationsPageContent } from "@/components/integrations/integrations-page";
import { PageSkeleton } from "@/components/shared/loading-state";

export const metadata = {
  title: "Integrations — BrandSure SEO",
  description: "Manage client data sources and platform connections for SEO intelligence.",
};

export default function IntegrationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <IntegrationsPageContent />
    </Suspense>
  );
}
