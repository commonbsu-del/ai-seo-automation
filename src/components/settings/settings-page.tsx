"use client";

import * as React from "react";
import { useActiveClient } from "@/contexts/client-context";
import { MOCK_CLIENT_WORKSPACES, type ClientUser } from "@/data/mock-clients";
import {
  getClientSettings,
  type WorkspaceSettingsData,
  type GeneralSettings,
  type SEOSettings,
  type NotificationSettings,
  type ClientProfileSettings,
} from "@/data/mock-settings";
import { SettingsHeader } from "./settings-header";
import { SettingsTabsContainer } from "./settings-tabs";
import { SettingsSaveBar } from "./settings-save-bar";
import { useToast } from "@/components/ui/toast";

export function SettingsPageContent() {
  const { activeClient } = useActiveClient();
  const { showToast } = useToast();

  const clientKey = activeClient?.slug || (activeClient?.name?.toLowerCase().includes("raven") ? "ravencraft" : "wexley");
  const currentWorkspace =
    MOCK_CLIENT_WORKSPACES.find((c) => c.id === clientKey) ||
    MOCK_CLIENT_WORKSPACES[0];
  const clientName = activeClient?.name || currentWorkspace.name;

  // Persisted (saved) snapshot
  const [savedSettings, setSavedSettings] = React.useState<WorkspaceSettingsData>(() => {
    const s = getClientSettings(clientKey);
    if (activeClient) {
      s.general.clientName = activeClient.name;
      if (activeClient.websiteUrl) {
        s.general.websiteUrl = activeClient.websiteUrl;
      }
      if (activeClient.timezone) {
        s.general.timezone = activeClient.timezone;
      }
    }
    return s;
  });

  // Form draft working state
  const [draftSettings, setDraftSettings] = React.useState<WorkspaceSettingsData>(() =>
    JSON.parse(JSON.stringify(savedSettings))
  );

  // Client users state
  const [users, setUsers] = React.useState<ClientUser[]>(() => currentWorkspace.users);

  // Saving simulation
  const [isSaving, setIsSaving] = React.useState(false);

  // Reinitialize when active client changes
  React.useEffect(() => {
    const fresh = getClientSettings(clientKey);
    if (activeClient) {
      fresh.general.clientName = activeClient.name;
      if (activeClient.websiteUrl) {
        fresh.general.websiteUrl = activeClient.websiteUrl;
      }
      if (activeClient.timezone) {
        fresh.general.timezone = activeClient.timezone;
      }
    }
    setSavedSettings(JSON.parse(JSON.stringify(fresh)));
    setDraftSettings(JSON.parse(JSON.stringify(fresh)));
    setUsers(currentWorkspace.users);
  }, [activeClient?.id, clientKey, currentWorkspace]);

  // Compute dirty state
  const isDirty = React.useMemo(() => {
    return JSON.stringify(savedSettings) !== JSON.stringify(draftSettings);
  }, [savedSettings, draftSettings]);

  // Handlers for updating draft parts
  const handleGeneralChange = (updated: GeneralSettings) => {
    setDraftSettings((prev) => ({ ...prev, general: updated }));
  };

  const handleSEOChange = (updated: SEOSettings) => {
    setDraftSettings((prev) => ({ ...prev, seo: updated }));
  };

  const handleNotificationsChange = (updated: NotificationSettings) => {
    setDraftSettings((prev) => ({ ...prev, notifications: updated }));
  };

  const handleClientProfileChange = (updated: ClientProfileSettings) => {
    setDraftSettings((prev) => ({ ...prev, clientProfile: updated }));
  };

  const handleUsersChange = (updatedUsers: ClientUser[]) => {
    setUsers(updatedUsers);
  };

  // Save changes
  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setSavedSettings(JSON.parse(JSON.stringify(draftSettings)));
      setIsSaving(false);
      showToast({
        title: "Settings Saved",
        description: `Workspace preferences for ${clientName} updated successfully.`,
        type: "success",
      });
    }, 600);
  };

  // Cancel / Revert changes
  const handleCancel = () => {
    setDraftSettings(JSON.parse(JSON.stringify(savedSettings)));
    showToast({
      title: "Changes Reverted",
      description: "Reverted unsaved form adjustments.",
      type: "info",
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <SettingsHeader clientName={clientName} isDirty={isDirty} />

      {/* Tabbed Configuration Container */}
      <SettingsTabsContainer
        clientName={clientName}
        settings={draftSettings}
        users={users}
        onGeneralChange={handleGeneralChange}
        onSEOChange={handleSEOChange}
        onNotificationsChange={handleNotificationsChange}
        onClientProfileChange={handleClientProfileChange}
        onUsersChange={handleUsersChange}
      />

      {/* Sticky Save Bar */}
      <SettingsSaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
