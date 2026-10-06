import * as React from "react";
import { Suspense } from "react";
import { IntegrationsPageContent } from "@/components/integrations/integrations-page";
import { PageSkeleton } from "@/components/shared/loading-state";
import { getCurrentClient } from "@/lib/auth/client-access";
import { getClientIntegrations } from "@/lib/data/integrations";

export const metadata = {
  title: "Integrations — BrandSure SEO",
  description: "Manage client data sources and platform connections for SEO intelligence.",
};

export default async function IntegrationsPage() {
  const activeClient = await getCurrentClient();
  const initialSources = activeClient ? await getClientIntegrations(activeClient.id) : [];

  return (
    <Suspense fallback={<PageSkeleton />}>
      <IntegrationsPageContent initialSources={initialSources} />
    </Suspense>
  );
}
