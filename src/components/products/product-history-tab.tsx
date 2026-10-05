'use client';

import React from 'react';
import { ProductDetailItem } from '@/data/mock-products';
import { 
  History, 
  Award, 
  Clock, 
  ShieldCheck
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
  const healthData = product.healthHistory;
  const rankingData = product.rankingHistory;
  const auditLogs = product.auditHistory;

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. SEO Health History Chart */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                SEO Health History
              </h3>
              <p className="text-[11px] text-[#8e9aa8]">Audit score progression over past 6 weeks</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Current: {product.seoHealth ?? '—'}/100
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={healthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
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
                  domain={[40, 100]} 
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
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                            Score: {payload[0].value} / 100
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
                  stroke="#10b981" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#healthGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Ranking Position History (Inverted Y-Axis: #1 at Top) */}
        <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-400" />
                Google Ranking History
              </h3>
              <p className="text-[11px] text-[#8e9aa8]">
                Keyword position (Position #1 is best)
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
              {product.currentPosition ? `Current: #${product.currentPosition}` : 'Not Ranking'}
            </span>
          </div>

          <div className="h-56 w-full">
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
                {/* Note: reversed={true} because rank #1 is top of chart */}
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
              Snapshot history of automated audit passes and issue variations.
            </p>
          </div>
          <span className="text-xs text-[#8e9aa8]">{auditLogs.length} Audits Logged</span>
        </div>

        <div className="divide-y divide-[#1e2532]">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-[#161c27]/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#18202d] border border-[#263246] flex items-center justify-center text-[#8e9aa8] flex-shrink-0">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-white">{log.date}</div>
                  <div className="text-[11px] text-[#8e9aa8]">{log.summary}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-auto">
                <div className="text-right">
                  <div className="text-[11px] text-[#8e9aa8]">Score</div>
                  <div className="font-bold text-white font-mono">{log.seoHealth}/100</div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-[#8e9aa8]">Issues</div>
                  <div className={`font-bold font-mono ${log.issueCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {log.issueCount} open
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
