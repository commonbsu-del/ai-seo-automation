'use client';

import * as React from 'react';
import {
  Search,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select } from '@/components/ui/select';
import { Tooltip } from '@/components/ui/tooltip';
import type { CompetitorKeywordItem } from '@/data/mock-competitors';

export interface CompetitorKeywordsTabProps {
  keywords: CompetitorKeywordItem[];
  competitorName: string;
}

export function CompetitorKeywordsTab({
  keywords,
  competitorName,
}: CompetitorKeywordsTabProps) {
  const [search, setSearch] = React.useState('');
  const [positionFilter, setPositionFilter] = React.useState('all');
  const [movementFilter, setMovementFilter] = React.useState('all');
  const [intentFilter, setIntentFilter] = React.useState('all');
  const [sortField, setSortField] = React.useState<'rank' | 'volume' | 'difficulty' | 'change'>('rank');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder(field === 'rank' ? 'asc' : 'desc');
    }
  };

  const filteredAndSortedKeywords = React.useMemo(() => {
    let result = [...keywords];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (k) =>
          k.keyword.toLowerCase().includes(q) ||
          k.competitorUrl.toLowerCase().includes(q)
      );
    }

    // Position filter
    if (positionFilter === 'top-3') {
      result = result.filter((k) => k.competitorRank <= 3);
    } else if (positionFilter === 'top-10') {
      result = result.filter((k) => k.competitorRank <= 10);
    } else if (positionFilter === 'top-20') {
      result = result.filter((k) => k.competitorRank <= 20);
    }

    // Movement filter
    if (movementFilter === 'gain') {
      result = result.filter((k) => k.change !== null && k.change > 0);
    } else if (movementFilter === 'loss') {
      result = result.filter((k) => k.change !== null && k.change < 0);
    } else if (movementFilter === 'unchanged') {
      result = result.filter((k) => k.change === 0 || k.change === null);
    }

    // Intent filter
    if (intentFilter !== 'all') {
      result = result.filter((k) => k.intent === intentFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let comp = 0;
      switch (sortField) {
        case 'rank':
          comp = a.competitorRank - b.competitorRank;
          break;
        case 'volume':
          comp = (a.volume ?? 0) - (b.volume ?? 0);
          break;
        case 'difficulty':
          comp = (a.difficulty ?? 0) - (b.difficulty ?? 0);
          break;
        case 'change':
          comp = (a.change ?? 0) - (b.change ?? 0);
          break;
      }
      return sortOrder === 'asc' ? comp : -comp;
    });

    return result;
  }, [keywords, search, positionFilter, movementFilter, intentFilter, sortField, sortOrder]);

  const renderSortIndicator = (field: typeof sortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-1 h-3 w-3 opacity-30 group-hover:opacity-70" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="ml-1 h-3 w-3 text-blue-600 dark:text-blue-400" />
    ) : (
      <ChevronDown className="ml-1 h-3 w-3 text-blue-600 dark:text-blue-400" />
    );
  };

  return (
    <div className="space-y-3">
      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter keywords, URLs..."
              className="h-8 w-full rounded-md border border-slate-200/80 bg-slate-50/50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="w-[110px]">
            <Select
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
              className="h-8 text-xs py-1 px-2"
            >
              <option value="all">Position: All</option>
              <option value="top-3">Top 3</option>
              <option value="top-10">Top 10</option>
              <option value="top-20">Top 20</option>
            </Select>
          </div>

          <div className="w-[120px]">
            <Select
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value)}
              className="h-8 text-xs py-1 px-2"
            >
              <option value="all">Movement: All</option>
              <option value="gain">Gains (↑)</option>
              <option value="loss">Losses (↓)</option>
              <option value="unchanged">Unchanged</option>
            </Select>
          </div>

          <div className="w-[115px]">
            <Select
              value={intentFilter}
              onChange={(e) => setIntentFilter(e.target.value)}
              className="h-8 text-xs py-1 px-2"
            >
              <option value="all">Intent: All</option>
              <option value="Commercial">Commercial</option>
              <option value="Transactional">Transactional</option>
              <option value="Informational">Informational</option>
              <option value="Navigational">Navigational</option>
            </Select>
          </div>
        </div>

        <span className="text-xs text-slate-500 font-mono pr-1">
          {filteredAndSortedKeywords.length} keywords
        </span>
      </div>

      {/* Keywords Table */}
      <div className="rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 select-none">
              <tr>
                <th scope="col" className="py-2.5 px-3 min-w-[190px]">
                  <span>Keyword</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[100px]">
                  <button
                    type="button"
                    onClick={() => handleSort('volume')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Volume</span>
                    {renderSortIndicator('volume')}
                  </button>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[80px]">
                  <button
                    type="button"
                    onClick={() => handleSort('difficulty')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>KD</span>
                    {renderSortIndicator('difficulty')}
                  </button>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[110px]">
                  <button
                    type="button"
                    onClick={() => handleSort('rank')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>{competitorName} Rank</span>
                    {renderSortIndicator('rank')}
                  </button>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[90px]">
                  <span>Previous</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[90px]">
                  <button
                    type="button"
                    onClick={() => handleSort('change')}
                    className="group flex items-center hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <span>Change</span>
                    {renderSortIndicator('change')}
                  </button>
                </th>
                <th scope="col" className="py-2.5 px-3 min-w-[200px] max-w-[280px]">
                  <span>Ranking URL</span>
                </th>
                <th scope="col" className="py-2.5 px-3 w-[110px]">
                  <span>Intent</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {filteredAndSortedKeywords.length > 0 ? (
                filteredAndSortedKeywords.map((k) => (
                  <tr
                    key={k.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-3 min-w-[190px]">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {k.keyword}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {k.volume ? k.volume.toLocaleString() : '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {k.difficulty ?? '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold">
                      <span
                        className={
                          k.competitorRank <= 3
                            ? 'text-amber-600 dark:text-amber-400'
                            : k.competitorRank <= 10
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        #{k.competitorRank}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">
                      {k.previousRank ? `#${k.previousRank}` : '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs">
                      {k.change !== null && k.change !== 0 ? (
                        <span
                          className={cn(
                            'inline-flex items-center gap-0.5 font-semibold',
                            k.change > 0 ? 'text-emerald-500' : 'text-rose-500'
                          )}
                        >
                          {k.change > 0 ? '↑' : '↓'} {Math.abs(k.change)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 min-w-[200px] max-w-[280px]">
                      <Tooltip content={k.competitorUrl}>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate block max-w-[260px]">
                          {k.competitorUrl}
                        </span>
                      </Tooltip>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">
                        {k.intent}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                    No keywords found matching current criteria.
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
