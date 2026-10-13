'use client';

import React from 'react';
import type { ProductDetailItem } from '@/data/mock-products';
import { 
  History, 
  Clock, 
  AlertTriangle,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface ProductHistoryTabProps {
  product: ProductDetailItem;
}

export function ProductHistoryTab({ product }: ProductHistoryTabProps) {
  const auditLogs = product.auditHistory || [];
  const rankingData = product.rankingHistory || [];
  const issueData =
    product.issueHistory && product.issueHistory.length > 0
      ? product.issueHistory
      : auditLogs.map((a) => ({ date: a.date, value: a.issueCount }));

  if (auditLogs.length === 0) {
    return (
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-8 text-center space-y-3">
        <Clock className="w-10 h-10 text-slate-500 mx-auto" />
        <h3 className="text-sm font-semibold text-white">No Audit History Recorded</h3>
        <p className="text-xs text-[#8e9aa8] max-w-md mx-auto">
          This product does not have any recorded audit snapshots in sync_runs yet. Click &quot;Refresh SEO Audit&quot; to perform an automated scan and log the first historical baseline.
        </p>
      </div>
    );
  }

  // Display logs newest-first in the timeline table
  const reversedLogs = [...auditLogs].reverse();

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Honest Issue Count History Chart (Replaces fabricated 0-100 score) */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Issue Count History
              </h3>
              <p className="text-[11px] text-[#8e9aa8]">Total issues detected per audit run</p>
            </div>
            <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              Current: {product.issueCount} {product.issueCount === 1 ? 'issue' : 'issues'}
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={issueData.length > 0 ? issueData : [{ date: product.lastAuditedAt, value: product.issueCount }]}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="issueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1c2534" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#6c798b" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#1e2532' }} 
                />
                <YAxis 
                  stroke="#6c798b" 
                  fontSize={11} 
                  allowDecimals={false}
                  tickLine={false} 
                  axisLine={{ stroke: '#1e2532' }} 
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-[#18202d] border border-[#263246] p-2.5 rounded-lg shadow-xl text-xs">
                          <div className="text-[#8e9aa8] text-[10px] mb-0.5">{payload[0].payload.date}</div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                            Issues: {payload[0].value} recorded
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#f59e0b" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#issueGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Position at Audit Trend Chart */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-400" />
                Position at Audit Trend
              </h3>
              <p className="text-[11px] text-[#8e9aa8]">Ranking position recorded at time of audit</p>
            </div>
            <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
              {product.currentPosition !== null ? `Current: #${product.currentPosition}` : 'Not Ranking'}
            </span>
          </div>

          <div className="h-56 w-full">
            {rankingData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rankingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2534" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6c798b" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={{ stroke: '#1e2532' }} 
                  />
                  <YAxis 
                    reversed={true} 
                    stroke="#6c798b" 
                    fontSize={11} 
                    domain={[1, 50]} 
                    tickLine={false} 
                    axisLine={{ stroke: '#1e2532' }} 
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-[#18202d] border border-[#263246] p-2.5 rounded-lg shadow-xl text-xs">
                            <div className="text-[#8e9aa8] text-[10px] mb-0.5">{payload[0].payload.date}</div>
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                              Position: #{payload[0].value}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#38bdf8" 
                    strokeWidth={2.5} 
                    dot={{ fill: '#38bdf8', r: 3 }} 
                    activeDot={{ r: 5 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#8e9aa8]">
                No historical positions recorded for this product.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audit History Timeline */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#1e2532] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Audit Log Timeline
            </h3>
            <p className="text-[11px] text-[#8e9aa8]">
              Chronological log of SEO-12 audit executions from sync_runs.
            </p>
          </div>
          <span className="text-xs text-[#8e9aa8]">{auditLogs.length} Audits Logged</span>
        </div>

        <div className="divide-y divide-[#1e2532]">
          {reversedLogs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-[#161c27]/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#18202d] border border-[#263246] flex items-center justify-center text-[#8e9aa8] shrink-0">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white">{log.date}</span>
                    {log.executionId && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1e2634] text-[#8e9aa8] border border-[#293548]">
                        Run #{log.executionId}
                      </span>
                    )}
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      log.status === 'completed'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {log.status || 'completed'}
                    </span>
                    {typeof log.findingsCreated === 'number' && (
                      <span className="text-[10px] text-slate-400">
                        ({log.findingsCreated} created)
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#8e9aa8] mt-0.5">{log.summary}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                {log.mainKeyword && (
                  <div className="text-right">
                    <div className="text-[10px] text-[#8e9aa8]">Keyword</div>
                    <div className="font-medium text-slate-200 truncate max-w-[140px]" title={log.mainKeyword}>
                      {log.mainKeyword}
                    </div>
                  </div>
                )}

                <div className="text-right">
                  <div className="text-[10px] text-[#8e9aa8]">Position</div>
                  <div className="font-bold text-sky-400 font-mono">
                    {log.positionAtAudit !== null && log.positionAtAudit !== undefined ? `#${log.positionAtAudit}` : '—'}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-[#8e9aa8]">Issues</div>
                  <div className={`font-bold font-mono ${log.issueCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {log.issueCount}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
