"use client";

import * as React from "react";
import { Sliders, Search, Bell, Users, Building } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GeneralSettingsTab } from "./general-settings";
import { SEOSettingsTab } from "./seo-settings";
import { NotificationSettingsTab } from "./notification-settings";
import { UserSettingsTab } from "./user-settings";
import { ClientSettingsTab } from "./client-settings";
import type {
  WorkspaceSettingsData,
  GeneralSettings,
  SEOSettings,
  NotificationSettings,
  ClientProfileSettings,
} from "@/data/mock-settings";
import type { ClientUser } from "@/data/mock-clients";

interface SettingsTabsContainerProps {
  clientName: string;
  settings: WorkspaceSettingsData;
  users: ClientUser[];
  onGeneralChange: (updated: GeneralSettings) => void;
  onSEOChange: (updated: SEOSettings) => void;
  onNotificationsChange: (updated: NotificationSettings) => void;
  onClientProfileChange: (updated: ClientProfileSettings) => void;
  onUsersChange: (updated: ClientUser[]) => void;
}

export function SettingsTabsContainer({
  clientName,
  settings,
  users,
  onGeneralChange,
  onSEOChange,
  onNotificationsChange,
  onClientProfileChange,
  onUsersChange,
}: SettingsTabsContainerProps) {
  return (
    <Tabs defaultValue="general" className="w-full space-y-6">
      {/* Scrollable tab bar on mobile / centered pill list on desktop */}
      <div className="overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        <TabsList className="inline-flex w-auto min-w-full sm:min-w-0 sm:w-auto h-10 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
          <TabsTrigger value="general" className="gap-2 px-3 py-1.5 text-xs font-medium">
            <Sliders className="h-3.5 w-3.5" />
            <span>General</span>
          </TabsTrigger>

          <TabsTrigger value="seo" className="gap-2 px-3 py-1.5 text-xs font-medium">
            <Search className="h-3.5 w-3.5" />
            <span>SEO</span>
          </TabsTrigger>

          <TabsTrigger value="notifications" className="gap-2 px-3 py-1.5 text-xs font-medium">
            <Bell className="h-3.5 w-3.5" />
            <span>Notifications</span>
          </TabsTrigger>

          <TabsTrigger value="users" className="gap-2 px-3 py-1.5 text-xs font-medium">
            <Users className="h-3.5 w-3.5" />
            <span>Users</span>
          </TabsTrigger>

          <TabsTrigger value="client" className="gap-2 px-3 py-1.5 text-xs font-medium">
            <Building className="h-3.5 w-3.5" />
            <span>Client</span>
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Tab Contents */}
      <TabsContent value="general" className="mt-0 focus-visible:outline-none">
        <GeneralSettingsTab data={settings.general} onChange={onGeneralChange} />
      </TabsContent>

      <TabsContent value="seo" className="mt-0 focus-visible:outline-none">
        <SEOSettingsTab data={settings.seo} onChange={onSEOChange} />
      </TabsContent>

      <TabsContent value="notifications" className="mt-0 focus-visible:outline-none">
        <NotificationSettingsTab
          data={settings.notifications}
          onChange={onNotificationsChange}
        />
      </TabsContent>

      <TabsContent value="users" className="mt-0 focus-visible:outline-none">
        <UserSettingsTab
          clientName={clientName}
          users={users}
          onUsersChange={onUsersChange}
        />
      </TabsContent>

      <TabsContent value="client" className="mt-0 focus-visible:outline-none">
        <ClientSettingsTab
          clientName={clientName}
          data={settings.clientProfile}
          onChange={onClientProfileChange}
        />
      </TabsContent>
    </Tabs>
  );
}
