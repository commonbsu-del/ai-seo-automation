import { Suspense } from "react";
import { NotificationsPageContent } from "@/components/notifications/notifications-page";

export const metadata = {
  title: "Notifications | BrandSure SEO",
  description:
    "Review automated alerts, scheduled workflow signals, and SEO updates.",
};

export default function NotificationsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8 animate-pulse">
          <div className="h-14 w-1/3 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="h-12 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-20 rounded-xl bg-slate-200/50 dark:bg-slate-800/50"
              />
            ))}
          </div>
        </div>
      }
    >
      <NotificationsPageContent />
    </Suspense>
  );
}
