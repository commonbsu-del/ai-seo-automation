"use client";

import { Menu } from "lucide-react";
import { ClientSelector } from "./client-selector";
import { UserMenu } from "./user-menu";
import { NotificationBell } from "./notification-bell";
import { cn } from "@/lib/utils";

export interface TopbarProps {
  onOpenMobileNav: () => void;
  className?: string;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileNav, className }) => {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs transition-colors dark:border-slate-800 dark:bg-slate-900/95",
        className
      )}
    >
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open mobile navigation"
          className="flex lg:hidden h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Client Selector */}
        <ClientSelector />
      </div>

      <div className="flex items-center gap-2.5">
        {/* Notifications Bell */}
        <NotificationBell />

        {/* User Menu */}
        <UserMenu />
      </div>
    </header>
  );
};
