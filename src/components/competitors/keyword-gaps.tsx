'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Sparkles,
  ExternalLink,
  MoreHorizontal,
  ListTodo,
} from 'lucide-react';
import { Select } from '@/components/ui/select';
import { Tooltip } from '@/components/ui/tooltip';
import { useToast } from '@/components/ui/toast';
import type { KeywordGapItem, GapOpportunity } from '@/data/mock-competitors';

export interface KeywordGapsTabProps {
  gaps: KeywordGapItem[];
  competitorName: string;
}

export function KeywordGapsTab({ gaps, competitorName }: KeywordGapsTabProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [search, setSearch] = React.useState('');
  const [opportunityFilter, setOpportunityFilter] = React.useState<'all' | GapOpportunity>('all');
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);

  // Close menu on outside click
  React.useEffect(() => {
    function handleClickOutside() {
      setActiveMenuId(null);
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleAskManager = (gap: KeywordGapItem) => {
    const prompt = encodeURIComponent(
      `How can Wexley outrank ${competitorName} for "${gap.keyword}"? ${competitorName} ranks #${gap.competitorRank} with URL ${gap.competitorUrl}, whereas Wexley ranks ${gap.wexleyRank ? `#${gap.wexleyRank}` : 'unranked'}.`
    );
    router.push(`/manager?q=${prompt}`);
  };

  const handleCreateTask = (gap: KeywordGapItem) => {
    showToast({
      title: 'Gap Task Created',
      description: `Targeting "${gap.keyword}" against ${competitorName} (Opportunity: ${gap.opportunity}).`,
      type: 'success',
    });
  };

  const filteredGaps = React.useMemo(() => {
    let result = [...gaps];

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (g) =>
          g.keyword.toLowerCase().includes(q) ||
          g.competitorUrl.toLowerCase().includes(q) ||
          (g.wexleyUrl && g.wexleyUrl.toLowerCase().includes(q))
      );
    }

    if (opportunityFilter !== 'all') {
      result = result.filter((g) => g.opportunity === opportunityFilter);
    }

    return result;
  }, [gaps, search, opportunityFilter]);

  const renderOpportunityBadge = (opp: GapOpportunity) => {
    switch (opp) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border border-rose-500/25 bg-rose-500/10 text-rose-500 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-400">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span>High</span>
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border border-amber-500/25 bg-amber-500/10 text-amber-500 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span>Medium</span>
          </span>
        );
      case 'Low':
        return (
          <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border border-slate-500/25 bg-slate-500/10 text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            <span>Low</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-3">
      {/* Information Alert explaining Keyword Gap Semantics */}
      <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-blue-900 dark:text-blue-300 flex items-start gap-2.5">
        <Sparkles className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Keyword Gap Semantics:
          </span>{' '}
          A keyword gap occurs where <strong>{competitorName} ranks in top SERP positions</strong> while{' '}
          <strong>Wexley does not rank or ranks significantly lower</strong>. High opportunity indicates {competitorName} owns Top 10 rankings while Wexley is completely unranked.
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keyword gaps, URLs..."
              className="h-8 w-full rounded-md border border-slate-200/80 bg-slate-50/50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="w-[140px]">
            <Select
              value={opportunityFilter}
              onChange={(e) => setOpportunityFilter(e.target.value as typeof opportunityFilter)}
              className="h-8 text-xs py-1 px-2"
            >
              <option value="all">Opportunity: All</option>
              <option value="High">High Opportunity</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>
          </div>
        </div>

        <span className="text-xs text-slate-500 font-mono pr-1">
          {filteredGaps.length} gaps detected
        </span>
      </div>

      {/* Gaps Table */}
      <div className="rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 select-none">
              <tr>
                <th scope="col" className="py-2.5 px-3 min-w-[190px]">
                  <span>Keyword</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[90px]">
                  <span>Volume</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[70px]">
                  <span>KD</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[110px]">
                  <span>{competitorName}</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[110px]">
                  <span>Wexley</span>
                </th>
                <th scope="col" className="py-2.5 px-3 min-w-[180px] max-w-[240px]">
                  <span>{competitorName} URL</span>
                </th>
                <th scope="col" className="py-2.5 px-3 min-w-[180px] max-w-[240px]">
                  <span>Wexley URL</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[100px]">
                  <span>Opportunity</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[50px] text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {filteredGaps.length > 0 ? (
                filteredGaps.map((g) => (
                  <tr
                    key={g.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    {/* Keyword + Tooltip reason */}
                    <td className="py-2.5 px-3 min-w-[190px]">
                      <Tooltip content={g.opportunityReason}>
                        <span className="font-medium text-slate-900 dark:text-slate-100 block cursor-help">
                          {g.keyword}
                        </span>
                      </Tooltip>
                    </td>

                    {/* Volume */}
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {g.volume ? g.volume.toLocaleString() : '—'}
                    </td>

                    {/* Difficulty */}
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {g.difficulty ?? '—'}
                    </td>

                    {/* Competitor Rank */}
                    <td className="py-2.5 px-3 font-mono font-semibold text-amber-600 dark:text-amber-400">
                      #{g.competitorRank}
                    </td>

                    {/* Wexley Rank */}
                    <td className="py-2.5 px-3 font-mono">
                      {g.wexleyRank ? (
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          #{g.wexleyRank}
                        </span>
                      ) : (
                        <span className="text-rose-500 font-semibold text-[11px]">
                          Not Ranking
                        </span>
                      )}
                    </td>

                    {/* Competitor URL (Truncated) */}
                    <td className="py-2.5 px-3 min-w-[180px] max-w-[240px]">
                      <Tooltip content={g.competitorUrl}>
                        <span className="font-mono text-[11px] text-slate-500 truncate block max-w-[220px]">
                          {g.competitorUrl}
                        </span>
                      </Tooltip>
                    </td>

                    {/* Wexley URL */}
                    <td className="py-2.5 px-3 min-w-[180px] max-w-[240px]">
                      {g.wexleyUrl ? (
                        <Tooltip content={g.wexleyUrl}>
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 truncate block max-w-[220px]">
                            {g.wexleyUrl}
                          </span>
                        </Tooltip>
                      ) : (
                        <span className="text-slate-400 font-mono text-xs">—</span>
                      )}
                    </td>

                    {/* Opportunity */}
                    <td className="py-2.5 px-3">
                      {renderOpportunityBadge(g.opportunity)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-2.5 px-3 w-[50px] text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="relative inline-block">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId((prev) => (prev === g.id ? null : g.id));
                          }}
                          aria-label={`Actions for gap ${g.keyword}`}
                          className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </button>

                        {activeMenuId === g.id && (
                          <div className="absolute right-0 z-50 mt-1 w-44 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80 text-left">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                router.push(`/keywords?q=${encodeURIComponent(g.keyword)}`);
                              }}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                              <span>View Keyword</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                handleAskManager(g);
                              }}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                              <span>Ask SEO Manager</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                handleCreateTask(g);
                              }}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <ListTodo className="h-3.5 w-3.5 text-slate-500" />
                              <span>Create Task</span>
                            </button>

                            <a
                              href={`https://${competitorName.toLowerCase().replace(/\s+/g, '')}.in${g.competitorUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenuId(null)}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                              <span>Open Competitor URL</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 text-xs">
                    No meaningful keyword gaps detected.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
