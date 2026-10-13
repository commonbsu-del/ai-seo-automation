'use client';

import * as React from 'react';
import { X, Plus, Globe, Building2, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { useActiveClient } from '@/contexts/client-context';
import type { CompetitorItem, CompetitorType } from '@/data/mock-competitors';

export interface AddCompetitorSheetProps {
  open: boolean;
  onClose: () => void;
  onAddCompetitor?: (competitor: CompetitorItem) => void;
}

const COMPETITOR_TYPES: CompetitorType[] = [
  'Direct Competitor',
  'Marketplace',
  'Brand',
  'Local Competitor',
  'Other',
];

export function AddCompetitorSheet({
  open,
  onClose,
  onAddCompetitor,
}: AddCompetitorSheetProps) {
  const { showToast } = useToast();
  const { activeClient } = useActiveClient();
  const [name, setName] = React.useState('');
  const [domain, setDomain] = React.useState('');
  const [type, setType] = React.useState<CompetitorType>('Direct Competitor');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Close on Escape key
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !domain.trim()) return;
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
      const res = await fetch('/api/seo/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          competitor_name: name.trim(),
          competitor_domain: domain.trim(),
          competitor_type: type,
          analyze_now: true,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.ok) {
        const errMsg = json?.error?.message || 'Failed to add competitor.';
        showToast({
          title: json?.error?.code === 'duplicate_competitor' ? 'Duplicate Competitor' : 'Failed to Add',
          description: errMsg,
          type: 'error',
        });
        return;
      }

      const createdCompetitor = json.data?.competitor;
      if (createdCompetitor) {
        onAddCompetitor?.(createdCompetitor);
      }

      showToast({
        title: 'Competitor Added',
        description: `${name.trim()} is now monitored. SEO-13 analysis initiated.`,
        type: 'success',
      });

      setName('');
      setDomain('');
      setType('Direct Competitor');
      onClose();
    } catch {
      showToast({
        title: 'Error',
        description: 'Network error connecting to competitor service.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-competitor-title"
      className="fixed inset-0 z-50 flex items-center justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="relative h-full w-full max-w-md bg-white p-6 shadow-2xl dark:border-l dark:border-slate-800 dark:bg-slate-900 animate-in slide-in-from-right duration-250 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 dark:text-blue-400">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h2 id="add-competitor-title" className="text-base font-semibold text-slate-900 dark:text-white">
                  Add Competitor
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track SERP rankings, keyword gaps and website changes.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Form */}
          <form id="add-competitor-form" onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="competitor-name" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Competitor Name <span className="text-rose-500">*</span>
              </label>
              <Input
                id="competitor-name"
                type="text"
                placeholder="e.g. Estre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                required
                className="text-xs"
              />
            </div>

            <div>
              <label htmlFor="competitor-domain" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Website Domain <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Globe className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  id="competitor-domain"
                  type="text"
                  placeholder="e.g. estre.in"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  disabled={isSubmitting}
                  required
                  className="pl-8 text-xs font-mono"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Enter apex domain. Normalized automatically across URLs.
              </p>
            </div>

            <div>
              <label htmlFor="competitor-type" className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Competitor Type
              </label>
              <Select
                id="competitor-type"
                value={type}
                onChange={(e) => setType(e.target.value as CompetitorType)}
                disabled={isSubmitting}
                className="text-xs"
              >
                {COMPETITOR_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>

            <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-blue-600 dark:text-blue-400 space-y-1 mt-6">
              <div className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Baseline Crawl &amp; Analysis</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Adding this domain schedules an immediate baseline inventory crawl. New page detections and content diffs will be measured relative to this initial baseline.
              </p>
            </div>
          </form>
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-competitor-form"
            variant="primary"
            size="sm"
            disabled={!name.trim() || !domain.trim() || isSubmitting}
            className="text-xs gap-1.5 font-medium cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Competitor</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
