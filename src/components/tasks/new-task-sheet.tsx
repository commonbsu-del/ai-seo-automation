import React, { useState } from 'react';
import { X, ListTodo, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import {
  TaskItem,
  TaskPriority,
  TaskStatus,
  TaskType,
  TaskEntityType,
  TaskSource,
} from '@/data/mock-tasks';

interface NewTaskSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: (task: TaskItem) => void;
}

import { useActiveClient } from '@/contexts/client-context';

export function NewTaskSheet({ isOpen, onClose, onTaskCreated }: NewTaskSheetProps) {
  const { activeClient } = useActiveClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('High');
  const [status, setStatus] = useState<TaskStatus>('To Do');
  const [assignee, setAssignee] = useState('Akhil');
  const [type, setType] = useState<TaskType>('Product SEO');
  const [entityType, setEntityType] = useState<TaskEntityType>('Product');
  const [entityLabel, setEntityLabel] = useState('');
  const [dueDate, setDueDate] = useState('8 Oct');
  const [source, setSource] = useState<TaskSource>('Manual');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    if (!activeClient?.id) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/seo/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          title: title.trim(),
          description: description.trim() || 'Custom optimization task planned in workspace.',
          priority: priority.toLowerCase(),
          task_type: type,
          entity_label: entityLabel.trim() || 'General Workspace',
          source_agent: source || 'Manual',
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || 'Failed to persist task in database.');
      }

      const resJson = await res.json();
      const dbTask = resJson.data;

      const newTask: TaskItem = {
        id: dbTask.id,
        title: dbTask.title,
        description: dbTask.description || '',
        priority,
        status: 'To Do',
        assignee,
        assigneeType:
          assignee === 'Akhil'
            ? 'User'
            : assignee.includes('Agent')
            ? 'Agent'
            : assignee.includes('Team')
            ? 'Team'
            : 'Unassigned',
        type,
        entityType,
        entityLabel: dbTask.entity_label || 'General Workspace',
        entityUrl: undefined,
        source,
        dueDate,
        createdAt: 'Just now',
        updatedAt: 'Just now',
      };

      onTaskCreated(newTask);
      onClose();
    } catch (err) {
      console.error('Error creating task:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-task-title"
      className="fixed inset-0 z-50 flex items-center justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Slide-over Drawer */}
      <div className="relative h-full w-full max-w-lg bg-[#121214] border-l border-[#27272A] p-6 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200 overflow-y-auto">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#27272A]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ListTodo className="h-4 w-4" />
              </div>
              <div>
                <h2 id="new-task-title" className="text-base font-semibold text-white">
                  Create New Task
                </h2>
                <p className="text-xs text-[#71717A]">
                  Plan, assign and schedule SEO optimization work.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md text-[#71717A] hover:text-white hover:bg-[#18181B] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <form id="new-task-form" onSubmit={handleSubmit} className="space-y-4 py-4 text-xs">
            <div>
              <label className="font-medium text-[#D4D4D8] block mb-1">
                Task Title <span className="text-rose-400">*</span>
              </label>
              <Input
                placeholder="e.g. Optimize Sofa Bed Collection Metadata"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="bg-[#18181B] border-[#27272A] text-white"
              />
            </div>

            <div>
              <label className="font-medium text-[#D4D4D8] block mb-1">Description</label>
              <Textarea
                rows={3}
                placeholder="Briefly describe what needs to be improved and expected outcome..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-[#18181B] border-[#27272A] text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Priority</label>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </Select>
              </div>

              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Blocked">Blocked</option>
                  <option value="Completed">Completed</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Assignee</label>
                <Select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                >
                  <option value="Akhil">Akhil (Agency Admin)</option>
                  <option value="SEO Team">SEO Team</option>
                  <option value="Content Team">Content Team</option>
                  <option value="Product SEO Agent">Product SEO Agent</option>
                  <option value="Technical SEO Agent">Technical SEO Agent</option>
                  <option value="Unassigned">Unassigned</option>
                </Select>
              </div>

              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Task Type</label>
                <Select
                  value={type}
                  onChange={(e) => setType(e.target.value as TaskType)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                >
                  <option value="Keyword">Keyword</option>
                  <option value="Content">Content</option>
                  <option value="Product SEO">Product SEO</option>
                  <option value="Internal Linking">Internal Linking</option>
                  <option value="Competitor">Competitor</option>
                  <option value="Ranking">Ranking</option>
                  <option value="Technical">Technical</option>
                  <option value="Reporting">Reporting</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Entity Type</label>
                <Select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value as TaskEntityType)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                >
                  <option value="Product">Product</option>
                  <option value="Collection">Collection</option>
                  <option value="Keyword">Keyword</option>
                  <option value="Page">Page</option>
                  <option value="Competitor">Competitor</option>
                  <option value="URL">URL</option>
                  <option value="Cluster">Cluster</option>
                  <option value="Site">Site</option>
                </Select>
              </div>

              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Entity Label</label>
                <Input
                  placeholder="e.g. Linea Luxury Sofa"
                  value={entityLabel}
                  onChange={(e) => setEntityLabel(e.target.value)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Due Date</label>
                <Input
                  placeholder="e.g. 8 Oct or Tomorrow"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                />
              </div>

              <div>
                <label className="font-medium text-[#D4D4D8] block mb-1">Source</label>
                <Select
                  value={source}
                  onChange={(e) => setSource(e.target.value as TaskSource)}
                  className="bg-[#18181B] border-[#27272A] text-white"
                >
                  <option value="Manual">Manual</option>
                  <option value="Opportunity">Opportunity</option>
                  <option value="SEO Manager">SEO Manager</option>
                  <option value="Product SEO">Product SEO</option>
                  <option value="Keyword Intelligence">Keyword Intelligence</option>
                  <option value="Rank Checker">Rank Checker</option>
                  <option value="Competitor Intelligence">Competitor Intelligence</option>
                </Select>
              </div>
            </div>

            <div>
              <label className="font-medium text-[#D4D4D8] block mb-1">Internal Notes</label>
              <Textarea
                rows={2}
                placeholder="Optional notes or collaboration details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-[#18181B] border-[#27272A] text-white"
              />
            </div>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#27272A] flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="border-[#27272A] text-[#A1A1AA] hover:text-white"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-task-form"
            variant="primary"
            size="sm"
            className="font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Task</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
