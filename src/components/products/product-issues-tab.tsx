'use client';

import React from 'react';
import { ProductDetailItem, ProductIssueItem, IssueSeverity } from '@/data/mock-products';
import { 
  CheckCircle2, 
  PlusCircle, 
  Check, 
  Filter
} from 'lucide-react';

interface ProductIssuesTabProps {
  product: ProductDetailItem;
  onCreateTask: (issue: ProductIssueItem) => void;
  onToggleResolve: (issueId: string) => void;
}

export function ProductIssuesTab({
  product,
  onCreateTask,
  onToggleResolve,
}: ProductIssuesTabProps) {
  const [severityFilter, setSeverityFilter] = React.useState<string>('All');

  const filteredIssues = React.useMemo(() => {
    return product.issues.filter((issue) => {
      if (severityFilter === 'All') return true;
      if (severityFilter === 'Resolved') return issue.status === 'resolved';
      return issue.severity === severityFilter.toLowerCase() && issue.status !== 'resolved';
    });
  }, [product.issues, severityFilter]);

  const counts = React.useMemo(() => {
    const total = product.issues.length;
    const critical = product.issues.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;
    const high = product.issues.filter(i => i.severity === 'high' && i.status !== 'resolved').length;
    const medium = product.issues.filter(i => i.severity === 'medium' && i.status !== 'resolved').length;
    const low = product.issues.filter(i => i.severity === 'low' && i.status !== 'resolved').length;
    const resolved = product.issues.filter(i => i.status === 'resolved').length;
    return { total, critical, high, medium, low, resolved };
  }, [product.issues]);

  const getSeverityBadge = (severity: IssueSeverity) => {
    switch (severity) {
      case 'critical':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'high':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'medium':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'low':
        return 'bg-[#1e2330] text-[#8e9aa8] border-[#2b3544]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#12161f] border border-[#1e2532] rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#8e9aa8] font-medium mr-1 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#6c798b]" />
            Severity Filter:
          </span>

          {[
            { id: 'All', label: 'All', count: counts.total },
            { id: 'Critical', label: 'Critical', count: counts.critical, color: 'text-rose-400' },
            { id: 'High', label: 'High', count: counts.high, color: 'text-amber-400' },
            { id: 'Medium', label: 'Medium', count: counts.medium, color: 'text-sky-400' },
            { id: 'Low', label: 'Low', count: counts.low, color: 'text-[#8e9aa8]' },
            { id: 'Resolved', label: 'Resolved', count: counts.resolved, color: 'text-emerald-400' },
          ].map((pill) => {
            const isActive = severityFilter === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setSeverityFilter(pill.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#222b3b] text-white font-semibold border border-[#33425b]'
                    : 'bg-[#161c27] text-[#8e9aa8] hover:text-white border border-transparent'
                }`}
              >
                <span>{pill.label}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#0d1117] ${pill.color || 'text-[#8e9aa8]'}`}>
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-[#8e9aa8]">
          Showing <span className="font-semibold text-white">{filteredIssues.length}</span> issues
        </div>
      </div>

      {/* Issues List */}
      {filteredIssues.length > 0 ? (
        <div className="space-y-3">
          {filteredIssues.map((issue) => (
            <div
              key={issue.id}
              className={`bg-[#12161f] border rounded-xl p-5 transition ${
                issue.status === 'resolved'
                  ? 'border-[#1e2532] opacity-60'
                  : issue.severity === 'critical'
                  ? 'border-rose-500/30'
                  : issue.severity === 'high'
                  ? 'border-amber-500/30'
                  : 'border-[#1e2532] hover:border-[#2d3a50]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-2.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getSeverityBadge(issue.severity)}`}>
                    {issue.severity}
                  </span>
                  <div>
                    <h3 className={`text-sm font-semibold text-white leading-snug ${issue.status === 'resolved' ? 'line-through text-[#8e9aa8]' : ''}`}>
                      {issue.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-[#8e9aa8]">
                      <span>Category: <strong className="text-[#cbd5e1] capitalize">{issue.category.replace('_', ' ')}</strong></span>
                      <span>•</span>
                      <span>Impact: <strong className="text-[#cbd5e1]">{issue.impact}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                  <button
                    onClick={() => onToggleResolve(issue.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition flex items-center gap-1.5 ${
                      issue.status === 'resolved'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                        : 'bg-[#18202d] text-[#cbd5e1] border-[#263246] hover:text-white hover:bg-[#202b3d]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{issue.status === 'resolved' ? 'Resolved' : 'Mark Reviewed'}</span>
                  </button>

                  {issue.status !== 'resolved' && (
                    <button
                      onClick={() => onCreateTask(issue)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition flex items-center gap-1.5 shadow-sm"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Create Task</span>
                    </button>
                  )}
                </div>
              </div>


              {/* Recommendation Callout */}
              <div className="bg-[#161c27] border border-[#1f2838] rounded-lg p-3 text-xs">
                <span className="font-semibold text-white block mb-1">Recommendation:</span>
                <p className="text-[#cbd5e1] leading-relaxed">
                  {issue.recommendation}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3 opacity-80" />
          <h3 className="text-sm font-semibold text-white mb-1">
            {severityFilter === 'Resolved' ? 'No Resolved Issues Yet' : 'No SEO Issues Found'}
          </h3>
          <p className="text-xs text-[#8e9aa8] max-w-sm mx-auto">
            {severityFilter === 'Resolved'
              ? 'Mark issues as reviewed or resolved after publishing updates.'
              : 'This product passed all SEO checks in the current filter category.'}
          </p>
        </div>
      )}
    </div>
  );
}
