"use client";

import * as React from "react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import type { RecommendedAction } from "@/data/mock-manager";

import { useActiveClient } from "@/contexts/client-context";

export interface CreateTaskSheetProps {
  open: boolean;
  onClose: () => void;
  initialAction?: RecommendedAction | null;
  onTaskCreated?: (taskTitle: string) => void;
  clientId?: string;
}

export const CreateTaskSheet: React.FC<CreateTaskSheetProps> = ({
  open,
  onClose,
  initialAction,
  onTaskCreated,
  clientId: propClientId,
}) => {
  const { showToast } = useToast();
  const { clientId: contextClientId } = useActiveClient();
  const activeClientId = propClientId || contextClientId;

  const [prevAction, setPrevAction] = React.useState(initialAction);
  const [title, setTitle] = React.useState(initialAction?.title || "");
  const [priority, setPriority] = React.useState<"HIGH" | "MEDIUM" | "LOW">(
    initialAction?.priority || "HIGH"
  );
  const [relatedEntity, setRelatedEntity] = React.useState(
    initialAction?.relatedEntity || ""
  );
  const [description, setDescription] = React.useState(
    initialAction?.description || ""
  );
  const [dueDate, setDueDate] = React.useState("2026-10-15");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Sync state without effect when initialAction prop changes
  if (prevAction !== initialAction) {
    setPrevAction(initialAction);
    setTitle(initialAction?.title || "");
    setPriority(initialAction?.priority || "HIGH");
    setRelatedEntity(initialAction?.relatedEntity || "");
    setDescription(initialAction?.description || "");
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (!activeClientId) {
      showToast({
        title: "Client required",
        description: "Please select an active client workspace before creating tasks.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/seo/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: activeClientId,
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          entity_label: relatedEntity.trim() || undefined,
          due_date: dueDate || undefined,
          source_agent: "SEO Manager",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        throw new Error(data?.error?.message || "Failed to create SEO task");
      }

      setIsSubmitting(false);
      onClose();
      showToast({
        title: "Task created",
        description: `"${title}" was added to the active SEO tasks queue.`,
        type: "success",
      });
      if (onTaskCreated) {
        onTaskCreated(title);
      }
    } catch (err: unknown) {
      setIsSubmitting(false);
      const errMsg = err instanceof Error ? err.message : "Failed to save SEO task.";
      showToast({
        title: "Could not create task",
        description: errMsg,
        type: "error",
      });
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      position="right"
      title="Create SEO Task"
      description="Turn AI recommendations into trackable work items."
      className="max-w-md p-6"
    >
      <form onSubmit={handleSubmit} className="flex flex-col h-full justify-between space-y-4 pt-2">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Task Title <span className="text-red-500">*</span>
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Optimize Linea Product SEO"
              className="mt-1 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Priority
              </label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as "HIGH" | "MEDIUM" | "LOW")}
                className="mt-1 text-xs"
              >
                <option value="HIGH">High Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="LOW">Low Priority</option>
              </Select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Due Date
              </label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Related Entity
            </label>
            <Input
              value={relatedEntity}
              onChange={(e) => setRelatedEntity(e.target.value)}
              placeholder="e.g. Sofa Bed Collection"
              className="mt-1 font-mono text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Detailed Description
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Action criteria and implementation steps..."
              rows={4}
              className="mt-1 text-xs leading-relaxed"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
          >
            Create Task
          </Button>
        </div>
      </form>
    </Drawer>
  );
};
