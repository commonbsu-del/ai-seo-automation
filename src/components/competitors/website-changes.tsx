'use client';

import * as React from 'react';
import {
  Search,
  Info,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Select } from '@/components/ui/select';
import { Tooltip } from '@/components/ui/tooltip';
import { ChangeEvidenceBadge } from './change-evidence-badge';
import type {
  WebsiteChangeItem,
  CompetitorDetailData,
} from '@/data/mock-competitors';

export interface WebsiteChangesTabProps {
  changes: WebsiteChangeItem[];
  baselineBreakdown: CompetitorDetailData['baselineBreakdown'];
  competitorName: string;
}

export function WebsiteChangesTab({
  changes,
  baselineBreakdown,
  competitorName,
}: WebsiteChangesTabProps) {
  const [evidenceFilter, setEvidenceFilter] = React.useState<string>('all');
  const [urlTypeFilter, setUrlTypeFilter] = React.useState<string>('all');
  const [search, setSearch] = React.useState('');
  const [baselineExpanded, setBaselineExpanded] = React.useState(false);

  // Groupings for the 4 core sections
  const confirmedNewList = React.useMemo(
    () => changes.filter((c) => c.evidenceType === 'confirmed_new'),
    [changes]
  );

  const confirmedUpdatedList = React.useMemo(
    () => changes.filter((c) => c.evidenceType === 'confirmed_updated'),
    [changes]
  );

  const sitemapSignalsList = React.useMemo(
    () => changes.filter((c) => c.evidenceType === 'sitemap_signal'),
    [changes]
  );

  const baselineList = React.useMemo(
    () => changes.filter((c) => c.evidenceType === 'baseline'),
    [changes]
  );

  // Filtered unified table
  const filteredChanges = React.useMemo(() => {
    let result = [...changes];

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((c) => c.url.toLowerCase().includes(q));
    }

    if (evidenceFilter !== 'all') {
      result = result.filter((c) => c.evidenceType === evidenceFilter);
    }

    if (urlTypeFilter !== 'all') {
      result = result.filter((c) => c.urlType === urlTypeFilter);
    }

    return result;
  }, [changes, search, evidenceFilter, urlTypeFilter]);

  return (
    <div className="space-y-5">
      {/* 4 CLEAR EVIDENCE SECTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* SECTION 1: CONFIRMED NEW */}
        <div className="rounded-lg border border-emerald-500/30 bg-white p-4 shadow-2xs dark:border-emerald-500/20 dark:bg-slate-900/90 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  1. Confirmed New ({confirmedNewList.length} URLs)
                </h3>
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                Post-baseline only
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 mb-3">
              URLs first detected <strong>AFTER</strong> the initial monitoring baseline crawl.
            </p>

            {confirmedNewList.length > 0 ? (
              <div className="space-y-2">
                {confirmedNewList.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Tooltip content={item.url}>
                        <span className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
                          {item.url}
                        </span>
                      </Tooltip>
                      <span className="rounded bg-emerald-500/10 px-1.5 py-0.2 text-[10px] font-medium text-emerald-500">
                        {item.urlType}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 pt-1.5 border-t border-slate-200/60 dark:border-slate-800/60">
                      <span>First seen: {item.firstSeenAt}</span>
                      <span className="font-mono text-emerald-500 font-medium">Post-baseline</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400 border border-dashed rounded-lg border-slate-200 dark:border-slate-800">
                No confirmed new URLs detected since monitoring began.
              </div>
            )}
          </div>
        </div>

        {/* SECTION 2: CONFIRMED UPDATED */}
        <div className="rounded-lg border border-blue-500/30 bg-white p-4 shadow-2xs dark:border-blue-500/20 dark:bg-slate-900/90 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-blue-500" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  2. Confirmed Updated ({confirmedUpdatedList.length} URLs)
                </h3>
              </div>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">
                Observed diff
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 mb-3">
              Existing monitored URLs where a later crawl run observed a verified page change.
            </p>

            <div className="space-y-2">
              {confirmedUpdatedList.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Tooltip content={item.url}>
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
                        {item.url}
                      </span>
                    </Tooltip>
                    <span className="rounded bg-blue-500/10 px-1.5 py-0.2 text-[10px] font-medium text-blue-500">
                      {item.urlType}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {item.changeDescription}
                  </p>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1.5 pt-1.5 border-t border-slate-200/60 dark:border-slate-800/60">
                    <span>Prev: {item.previousLastmod}</span>
                    <span className="text-blue-500 font-semibold">Curr: {item.lastmod}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 3: SITEMAP MODIFICATION SIGNALS */}
        <div className="rounded-lg border border-amber-500/30 bg-white p-4 shadow-2xs dark:border-amber-500/20 dark:bg-slate-900/90 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-amber-500" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  3. Sitemap Modification Signals
                </h3>
              </div>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                Lastmod only
              </span>
            </div>

            {/* MANDATORY DISCLAIMER BANNER */}
            <div className="mt-2 mb-3 rounded-md border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>ℹ Sitemap modification date does not necessarily indicate the original page launch date.</strong>
              </span>
            </div>

            <div className="space-y-2">
              {sitemapSignalsList.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Tooltip content={item.url}>
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
                        {item.url}
                      </span>
                    </Tooltip>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {item.lastmod}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {item.changeDescription}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 4: BASELINE INVENTORY */}
        <div className="rounded-lg border border-slate-300/80 bg-white p-4 shadow-2xs dark:border-slate-700/80 dark:bg-slate-900/90 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-slate-500" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  4. Baseline Inventory ({baselineBreakdown.total} URLs)
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {baselineBreakdown.baselineDate}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 mb-3">
              URLs that existed on {competitorName} when monitoring started. <em>Not confirmed new launches.</em>
            </p>

            <div className="grid grid-cols-3 gap-2">
              {baselineBreakdown.categories.map((c) => (
                <div
                  key={c.category}
                  className="p-2 rounded-lg border border-slate-200/70 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40 text-center"
                >
                  <span className="text-[10px] text-slate-400 block truncate">{c.category}s</span>
                  <span className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200">
                    {c.count}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Sample baseline URLs shown in table below
              </span>
              <button
                type="button"
                onClick={() => setBaselineExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400 font-medium cursor-pointer"
              >
                <span>{baselineExpanded ? 'Hide baseline list' : 'View Baseline URLs'}</span>
                {baselineExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EXPANDABLE BASELINE TABLE VIEW */}
      {baselineExpanded && (
        <div className="rounded-lg border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 space-y-3 animate-in fade-in-50">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Baseline Inventory Sample URLs (Status: Baseline · Not New)
            </h4>
            <span className="text-xs text-slate-400 font-mono">
              Inventoried {baselineBreakdown.baselineDate}
            </span>
          </div>

          <div className="overflow-x-auto rounded border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-[11px] font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 px-3">URL</th>
                  <th className="py-2 px-3 w-[100px]">Type</th>
                  <th className="py-2 px-3 w-[120px]">First Seen</th>
                  <th className="py-2 px-3 w-[120px]">Lastmod</th>
                  <th className="py-2 px-3 w-[100px]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {baselineList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2 px-3 font-mono text-slate-800 dark:text-slate-200">
                      {item.url}
                    </td>
                    <td className="py-2 px-3 text-slate-500">{item.urlType}</td>
                    <td className="py-2 px-3 text-slate-500">{item.firstSeenAt}</td>
                    <td className="py-2 px-3 font-mono text-slate-500">{item.lastmod}</td>
                    <td className="py-2 px-3">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                        Baseline
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. UNIFIED FILTERED WEBSITE CHANGES TABLE */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
          <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter change records by URL..."
                className="h-8 w-full rounded-md border border-slate-200/80 bg-slate-50/50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="w-[160px]">
              <Select
                value={evidenceFilter}
                onChange={(e) => setEvidenceFilter(e.target.value)}
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">All Evidence Types</option>
                <option value="confirmed_new">Confirmed New</option>
                <option value="confirmed_updated">Confirmed Updated</option>
                <option value="sitemap_signal">Sitemap Modification Signal</option>
                <option value="baseline">Baseline Inventory</option>
                <option value="unknown">Unknown Evidence</option>
              </Select>
            </div>

            <div className="w-[120px]">
              <Select
                value={urlTypeFilter}
                onChange={(e) => setUrlTypeFilter(e.target.value)}
                className="h-8 text-xs py-1 px-2"
              >
                <option value="all">All URL Types</option>
                <option value="Product">Product</option>
                <option value="Collection">Collection</option>
                <option value="Page">Page</option>
                <option value="Blog">Blog</option>
                <option value="Other">Other</option>
              </Select>
            </div>
          </div>

          <span className="text-xs text-slate-500 font-mono pr-1">
            {filteredChanges.length} URL change records
          </span>
        </div>

        <div className="rounded-lg border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 select-none">
                <tr>
                  <th scope="col" className="py-2.5 px-3 min-w-[200px] max-w-[280px]">
                    <span>URL</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[100px]">
                    <span>Type</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[150px]">
                    <span>Evidence Type</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 min-w-[200px]">
                    <span>Observation / Diff</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[120px]">
                    <span>Evidence Date</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[100px]">
                    <span>Lastmod</span>
                  </th>
                  <th scope="col" className="py-2.5 px-3 w-[80px]">
                    <span>Status</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {filteredChanges.length > 0 ? (
                  filteredChanges.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 min-w-[200px] max-w-[280px]">
                        <Tooltip content={item.url}>
                          <span className="font-mono text-[11px] text-slate-900 dark:text-slate-100 truncate block max-w-[260px]">
                            {item.url}
                          </span>
                        </Tooltip>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {item.urlType}
                      </td>
                      <td className="py-2.5 px-3">
                        <ChangeEvidenceBadge evidenceType={item.evidenceType} />
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-400">
                        {item.changeDescription}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                        {item.detectedAt}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                        {item.lastmod ?? '—'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[11px] text-slate-600 dark:text-slate-400">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-xs">
                      No confirmed changes detected matching the filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
