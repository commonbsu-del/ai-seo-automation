"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Building2, Search, Plus, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOCK_CLIENT_WORKSPACES } from "@/data/mock-clients";
import { Badge } from "@/components/ui/badge";

interface SelectorClientItem {
  id: string;
  name: string;
  slug?: string;
  domain?: string | null;
  status?: string;
}

export const ClientSelector: React.FC<{ className?: string }> = ({ className }) => {
  const router = useRouter();
  const [clients, setClients] = React.useState<SelectorClientItem[]>(MOCK_CLIENT_WORKSPACES);
  const [selectedClient, setSelectedClient] = React.useState<SelectorClientItem>(
    MOCK_CLIENT_WORKSPACES[0]
  );
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let isMounted = true;
    async function loadAccessibleClients() {
      try {
        const res = await fetch("/api/clients");
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.clients && Array.isArray(json.data.clients) && json.data.clients.length > 0 && isMounted) {
            setClients(json.data.clients);
            const currentId = json.data.currentClientId;
            const matched = json.data.clients.find(
              (c: SelectorClientItem) => c.id === currentId || c.slug === currentId
            );
            if (matched) {
              setSelectedClient(matched);
            } else {
              setSelectedClient(json.data.clients[0]);
            }
          }
        }
      } catch {
        // Fallback to mock data gracefully
      }
    }
    loadAccessibleClients();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectClient = async (client: SelectorClientItem) => {
    setSelectedClient(client);
    setIsOpen(false);
    setSearch("");

    try {
      await fetch("/api/client/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: client.id }),
      });
      router.refresh();
    } catch {
      // ignore
    }
  };

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.domain && c.domain.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div ref={containerRef} className={cn("relative inline-block text-left", className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn(
          "flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-xs transition-colors",
          "hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1",
          "dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        )}
      >
        <div className="flex h-5 w-5 items-center justify-center rounded-xs bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
          <Building2 className="h-3 w-3" />
        </div>
        <div className="flex flex-col text-left">
          <span className="truncate max-w-[130px] font-semibold text-slate-900 dark:text-white leading-tight">
            {selectedClient.name}
          </span>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 z-50 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80"
        >
          <div className="px-2 pt-1 pb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Active Client Workspace
            </span>
          </div>

          <div className="relative mb-2 flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients..."
              className="h-8 w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-100"
            />
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1">
            {filteredClients.map((client) => {
              const isSelected = client.id === selectedClient.id;
              return (
                <button
                  key={client.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelectClient(client)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors group",
                    isSelected
                      ? "bg-blue-50/90 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100 font-medium"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  )}
                >
                  <div className="flex flex-col min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold truncate">{client.name}</span>
                      {client.status === "Setup Required" && (
                        <Badge variant="warning" className="text-[9px] px-1.5 py-0">
                          Setup Required
                        </Badge>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono truncate">
                      {client.domain}
                    </span>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 ml-1" />
                  )}
                </button>
              );
            })}
            {filteredClients.length === 0 && (
              <div className="py-4 text-center text-xs text-slate-400">
                No clients match &ldquo;{search}&rdquo;
              </div>
            )}
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-0.5">
            <Link
              href="/clients"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span>Manage Clients</span>
            </Link>
            <Link
              href="/clients/new"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>+ Add Client</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
