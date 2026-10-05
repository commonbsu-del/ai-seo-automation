import * as React from "react";
import { Suspense } from "react";
import { SettingsPageContent } from "@/components/settings/settings-page";
import { PageSkeleton } from "@/components/shared/loading-state";

export const metadata = {
  title: "Settings — BrandSure SEO",
  description: "Configure workspace parameters, SEO targets, user access, and notification rules.",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsPageContent />
    </Suspense>
  );
}
