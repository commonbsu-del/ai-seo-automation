"use client";

import * as React from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { Drawer } from "@/components/ui/drawer";
import { ToastProvider } from "@/components/ui/toast";

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);

  return (
    <ToastProvider>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex h-full shrink-0 print:!hidden" data-sidebar>
          <Sidebar
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
          />
        </div>

        {/* Mobile Navigation Drawer */}
        <Drawer
          open={isMobileNavOpen}
          onClose={() => setIsMobileNavOpen(false)}
          position="left"
          className="p-0 max-w-[260px] bg-slate-900 text-slate-100 border-none print:!hidden"
        >
          <div className="h-full">
            <Sidebar
              isCollapsed={false}
              onNavigate={() => setIsMobileNavOpen(false)}
              className="w-full border-none"
            />
          </div>
        </Drawer>

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          <div className="print:!hidden" data-topbar>
            <Topbar onOpenMobileNav={() => setIsMobileNavOpen(true)} />
          </div>

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
};
