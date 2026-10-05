"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Users, PlugZap, Sliders, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface ClientTabsNavProps {
  clientId: string;
  clientName: string;
  websiteUrl: string;
}

export const ClientTabsNav: React.FC<ClientTabsNavProps> = ({
  clientId,
  clientName,
  websiteUrl,
}) => {
  const pathname = usePathname();
  const basePath = `/clients/${clientId}`;

  const tabs = [
    {
      label: "Overview",
      href: basePath,
      icon: LayoutGrid,
      isActive: pathname === basePath,
    },
    {
      label: "Users",
      href: `${basePath}/users`,
      icon: Users,
      isActive: pathname === `${basePath}/users`,
    },
    {
      label: "Integrations",
      href: `${basePath}/integrations`,
      icon: PlugZap,
      isActive: pathname === `${basePath}/integrations`,
    },
    {
      label: "SEO Settings",
      href: `${basePath}/settings`,
      icon: Sliders,
      isActive: pathname === `${basePath}/settings`,
    },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 gap-3 pb-0">
      <nav className="flex space-x-1 overflow-x-auto" aria-label={`${clientName} Workspace Subnav`}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={cn(
                "inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap",
                tab.isActive
                  ? "border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden sm:flex items-center gap-2 pb-2">
        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-mono transition-colors"
        >
          <span>{websiteUrl.replace(/^https?:\/\//, "")}</span>
          <ExternalLink className="h-3 w-3" />
        </a>
        <Link href={`/dashboard?client=${clientId}`}>
          <Button variant="outline" size="sm" className="h-7 text-xs">
            Open SEO Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
