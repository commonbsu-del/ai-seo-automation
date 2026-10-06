"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import type { AccessibleClient } from "@/lib/auth/client-access";
import type { ClientRole } from "@/lib/supabase/types";

export interface ClientContextValue {
  activeClient: AccessibleClient | null;
  accessibleClients: AccessibleClient[];
  role: ClientRole | null;
  clientId: string | null;
  clientName: string;
  clientSlug: string;
  isLoading: boolean;
  switchClient: (clientId: string) => Promise<boolean>;
}

const ClientContext = React.createContext<ClientContextValue | undefined>(undefined);

export interface ClientContextProviderProps {
  initialActiveClient: AccessibleClient | null;
  initialAccessibleClients: AccessibleClient[];
  children: React.ReactNode;
}

export function ClientContextProvider({
  initialActiveClient,
  initialAccessibleClients,
  children,
}: ClientContextProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [activeClient, setActiveClient] = React.useState<AccessibleClient | null>(initialActiveClient);
  const [accessibleClients, setAccessibleClients] = React.useState<AccessibleClient[]>(initialAccessibleClients);
  const [isLoading, setIsLoading] = React.useState(false);

  // Sync state if server re-renders layout with fresh props
  React.useEffect(() => {
    setActiveClient(initialActiveClient);
  }, [initialActiveClient]);

  React.useEffect(() => {
    setAccessibleClients(initialAccessibleClients);
  }, [initialAccessibleClients]);

  const switchClient = React.useCallback(
    async (targetClientId: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/client/select", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clientId: targetClientId }),
        });

        if (!res.ok) {
          setIsLoading(false);
          return false;
        }

        const data = await res.json();
        const resolvedId = data?.data?.selectedClientId || targetClientId;

        // Update local state optimistically with matched client
        const matched = accessibleClients.find(
          (c) => c.id === resolvedId || c.slug === resolvedId
        );
        if (matched) {
          setActiveClient(matched);
        }

        // Detail Route Stale Data Protection (Step 8 & 16):
        // If user is on an entity detail route belonging to previous client,
        // navigate to the index route to prevent leaking stale client data.
        const detailRouteRegex = /^\/(products|competitors|opportunities|tasks|reports|approvals|clients)\/[^/]+(?:\/.*)?$/;
        if (detailRouteRegex.test(pathname)) {
          const parentIndex = "/" + pathname.split("/")[1];
          router.push(parentIndex);
        } else {
          router.refresh();
        }

        setIsLoading(false);
        return true;
      } catch (err) {
        setIsLoading(false);
        return false;
      }
    },
    [accessibleClients, pathname, router]
  );

  const value = React.useMemo<ClientContextValue>(() => {
    const defaultName = activeClient?.name || "Wexley";
    const defaultSlug = activeClient?.slug || "wexley";
    const defaultId = activeClient?.id || null;

    return {
      activeClient,
      accessibleClients,
      role: activeClient?.role || null,
      clientId: defaultId,
      clientName: defaultName,
      clientSlug: defaultSlug,
      isLoading,
      switchClient,
    };
  }, [activeClient, accessibleClients, isLoading, switchClient]);

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
}

export function useActiveClient(): ClientContextValue {
  const context = React.useContext(ClientContext);
  if (!context) {
    throw new Error("useActiveClient must be used within a ClientContextProvider");
  }
  return context;
}
