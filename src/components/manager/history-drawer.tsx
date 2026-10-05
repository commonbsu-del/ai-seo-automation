"use client";

import * as React from "react";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Edit2, MessageSquare, Search, Trash2 } from "lucide-react";
import type { ConversationHistoryItem } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  conversations: ConversationHistoryItem[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onDeleteConversation?: (id: string) => void;
  onRenameConversation?: (id: string, newTitle: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onRenameConversation,
}) => {
  const { showToast } = useToast();
  const [search, setSearch] = React.useState("");

  const filteredConversations = React.useMemo(() => {
    if (!search.trim()) return conversations;
    const q = search.toLowerCase();
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, search]);

  const groups = ["TODAY", "YESTERDAY", "PREVIOUS 7 DAYS"] as const;

  const handleDelete = (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    if (onDeleteConversation) {
      onDeleteConversation(id);
      showToast({
        title: "Conversation deleted",
        description: `"${title}" was removed from history.`,
        type: "info",
      });
    }
  };

  const handleRename = (e: React.MouseEvent, id: string, currentTitle: string) => {
    e.stopPropagation();
    const newTitle = window.prompt("Enter new conversation title:", currentTitle);
    if (newTitle && newTitle.trim() && onRenameConversation) {
      onRenameConversation(id, newTitle.trim());
      showToast({
        title: "Conversation renamed",
        description: `Title updated to "${newTitle.trim()}".`,
        type: "success",
      });
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      position="right"
      title="Conversation History"
      description="Previous SEO Manager queries and research sessions."
      className="max-w-sm p-4"
    >
      <div className="flex flex-col h-full space-y-3 pt-1">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="h-8 pl-8 text-xs bg-slate-50 dark:bg-slate-900"
          />
        </div>

        {/* Grouped List */}
        <div className="flex-1 overflow-y-auto space-y-4 pt-1">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No conversations found.
            </div>
          ) : (
            groups.map((grp) => {
              const groupItems = filteredConversations.filter((c) => c.group === grp);
              if (groupItems.length === 0) return null;

              return (
                <div key={grp} className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                    {grp}
                  </span>

                  <div className="space-y-0.5">
                    {groupItems.map((item) => {
                      const isActive = item.id === activeConversationId;
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            onSelectConversation(item.id);
                            onClose();
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              onSelectConversation(item.id);
                              onClose();
                            }
                          }}
                          className={cn(
                            "group flex items-center justify-between gap-2 rounded-lg p-2 text-xs transition-all text-left cursor-pointer",
                            isActive
                              ? "bg-slate-100 text-slate-900 font-semibold dark:bg-slate-800 dark:text-white"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-200"
                          )}
                        >
                          <div className="min-w-0 flex-1 flex items-center gap-2">
                            <MessageSquare
                              className={cn(
                                "h-3.5 w-3.5 shrink-0",
                                isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400"
                              )}
                            />
                            <div className="min-w-0">
                              <span className="truncate block font-medium">
                                {item.title}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono block">
                                {item.timestamp} · {item.clientName}
                              </span>
                            </div>
                          </div>

                          <div className="hidden group-hover:flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => handleRename(e, item.id, item.title)}
                              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                              aria-label="Rename"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDelete(e, item.id, item.title)}
                              className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded"
                              aria-label="Delete"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Drawer>
  );
};
