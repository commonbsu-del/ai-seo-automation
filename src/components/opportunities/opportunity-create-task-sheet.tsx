'use client';

import * as React from 'react';
import { X, ListTodo, Plus, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import type { OpportunityItem, OpportunityPriority } from '@/data/mock-opportunities';

export interface OpportunityCreateTaskSheetProps {
  open?: boolean;
  isOpen?: boolean;
  opportunity: OpportunityItem;
  defaultDescription?: string;
  suggestedDescription?: string;
  onClose: () => void;
  onTaskCreated?: ((opportunityId: string) => void) | ((task: { title: string; priority: string; description: string }) => void);
}

import { useActiveClient } from '@/contexts/client-context';

export function OpportunityCreateTaskSheet({
  open,
  isOpen,
  opportunity,
  defaultDescription,
  suggestedDescription,
  onClose,
  onTaskCreated,
}: OpportunityCreateTaskSheetProps) {
  const isSheetOpen = Boolean(open ?? isOpen);
  const effectiveDefaultDesc =
    defaultDescription ||
    suggestedDescription ||
    `Implement targeted optimizations for ${opportunity.entityLabel} based on findings from ${opportunity.sourceAgent}. Potential impact: ${opportunity.potential}.`;

  const { showToast } = useToast();
  const { activeClient } = useActiveClient();
  const [prevOpportunity, setPrevOpportunity] = React.useState(opportunity);
  const [title, setTitle] = React.useState(opportunity.title);
  const [priority, setPriority] = React.useState<OpportunityPriority>(opportunity.priority);
  const [assignee, setAssignee] = React.useState('Akhil (Agency Admin)');
  const [description, setDescription] = React.useState(effectiveDefaultDesc);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Sync state when opportunity prop changes without calling setState inside useEffect
  if (opportunity.id !== prevOpportunity.id) {
    setPrevOpportunity(opportunity);
    setTitle(opportunity.title);
    setPriority(opportunity.priority);
    setDescription(effectiveDefaultDesc);
  }

  // Close on Escape
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isSheetOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSheetOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    if (!activeClient?.id) {
      showToast({
        title: 'Error',
        description: 'No active workspace selected.',
        type: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Write task to public.seo_tasks preserving opportunity traceability
      const res = await fetch('/api/seo/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          title: title.trim(),
          description: description.trim(),
          priority: priority.toLowerCase(),
          task_type: opportunity.type,
          entity_label: opportunity.entityLabel,
          source_agent: opportunity.sourceAgent,
          opportunity_id: opportunity.id,
          source_opportunity_type: opportunity.type,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || 'Failed to persist task in database.');
      }

      // 2. Update opportunity status in public.seo_opportunities
      await fetch('/api/seo/opportunities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          opportunity_id: opportunity.id,
          status: 'converted_to_task',
        }),
      }).catch(() => null);

      if (typeof onTaskCreated === 'function') {
        try {
          (onTaskCreated as (task: { title: string; priority: string; description: string }) => void)({
            title,
            priority,
            description,
          });
        } catch {
          (onTaskCreated as (id: string) => void)(opportunity.id);
        }
      }

      showToast({
        title: 'Task Created',
        description: `Task "${title}" created and saved to database.`,
        type: 'success',
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error creating task.';
      showToast({
        title: 'Error',
        description: msg,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isSheetOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-task-sheet-title"
      className="fixed inset-0 z-50 flex items-center justify-end"
    >
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="relative h-full w-full max-w-md bg-white p-6 shadow-2xl dark:border-l dark:border-slate-800 dark:bg-slate-900 animate-in slide-in-from-right duration-250 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                <ListTodo className="h-4 w-4" />
              </div>
              <div>
                <h2 id="create-task-sheet-title" className="text-base font-semibold text-slate-900 dark:text-white">
                  Create Optimization Task
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Convert this SEO opportunity into an actionable workflow task.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Form */}
          <form id="create-task-form" onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="task-title" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Task Title <span className="text-rose-500">*</span>
              </label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="text-xs h-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-priority" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Priority
                </label>
                <Select
                  id="task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as OpportunityPriority)}
                  className="text-xs h-9"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </Select>
              </div>

              <div>
                <label htmlFor="task-assignee" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Assignee
                </label>
                <Select
                  id="task-assignee"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="text-xs h-9"
                >
                  <option value="Akhil (Agency Admin)">Akhil (Agency Admin)</option>
                  <option value="John (Client Admin)">John (Client Admin)</option>
                  <option value="SEO Specialist Agent">SEO Specialist Agent</option>
                </Select>
              </div>
            </div>

            <div>
              <label htmlFor="task-entity" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Related Entity
              </label>
              <Input
                id="task-entity"
                value={`${opportunity.entityLabel} (${opportunity.type})`}
                disabled
                className="text-xs h-9 bg-slate-50 dark:bg-slate-950 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="task-description" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Task Description & Instructions
              </label>
              <Textarea
                id="task-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="text-xs resize-none"
              />
            </div>

            <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5 text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/40 dark:text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                <span>Opportunity Linked</span>
              </div>
              <p className="text-[11px]">
                Originating from <strong>{opportunity.sourceAgent}</strong>. Status will automatically update to &quot;Task Created&quot;.
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-xs cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-task-form"
            variant="primary"
            size="sm"
            disabled={!title.trim() || isSubmitting}
            className="text-xs gap-1.5 font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isSubmitting ? 'Creating...' : 'Create Task'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
