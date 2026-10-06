import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getAccessibleClients, getCurrentClient } from "@/lib/auth/client-access";
import { ClientContextProvider } from "@/contexts/client-context";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [accessibleClients, currentClient] = await Promise.all([
    getAccessibleClients(),
    getCurrentClient(),
  ]);

  return (
    <ClientContextProvider
      initialActiveClient={currentClient}
      initialAccessibleClients={accessibleClients}
    >
      <AppShell>{children}</AppShell>
    </ClientContextProvider>
  );
}
