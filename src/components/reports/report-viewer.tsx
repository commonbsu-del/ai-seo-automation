'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  ArrowLeft,
  FileDown,
  Printer,
  MoreHorizontal,
  TrendingUp,
  Target,
  Search,
  Package,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import {
  type ReportRecord,
  type ReportDetailData,
  SEPTEMBER_REPORT_DETAIL,
  RANKING_DISTRIBUTION,
  formatReportPeriod,
  formatReportDate,
} from '@/data/mock-reports';

const emptySubscribe = () => () => {};
const CHART_COLORS = ['#2563eb', '#4f46e5', '#0284c7', '#059669', '#8b5cf6'];

interface ReportViewerProps {
  report: ReportRecord;
  detailData?: ReportDetailData;
  clientName?: string;
  dataQuality?: Record<string, unknown>;
}

// ── Section Wrapper ──────────────────────────────────────────

function ReportSection({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="rounded-xl border border-slate-200/80 bg-white/80 p-5 sm:p-6 dark:border-slate-800/60 dark:bg-slate-900/50 print:border print:border-slate-200 print:bg-white print:shadow-none print:p-4"
    >
      <div className="flex items-center gap-2 mb-4 print:mb-3">
        <span className="text-blue-600 dark:text-blue-400 print:text-blue-700">{icon}</span>
        <h2 className="text-base font-bold text-slate-900 dark:text-white print:text-slate-900">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

// ── KPI Metric Block ─────────────────────────────────────────

function MetricBlock({
  label,
  value,
  change,
  isPosition,
}: {
  label: string;
  value: string;
  change: string;
  isPosition?: boolean;
}) {
  const isPositive = change.startsWith('+') || change.startsWith('Improved');
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40 print:border-slate-200 print:bg-slate-50">
      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-600">
        {label}
      </p>
      <p className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5 print:text-slate-900">
        {isPosition && '#'}{value}
      </p>
      <p
        className={cn(
          'text-[11px] font-medium mt-0.5',
          isPositive
            ? 'text-emerald-600 dark:text-emerald-400 print:text-emerald-700'
            : 'text-slate-500'
        )}
      >
        {change}
      </p>
    </div>
  );
}

// ── Stat Pill ────────────────────────────────────────────────

function StatPill({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-slate-100 bg-slate-50/60 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/40 print:border-slate-200 print:bg-white">
      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">
        {label}
      </span>
      <span className={cn('text-sm font-bold font-mono', color || 'text-slate-900 dark:text-white print:text-slate-900')}>
        {value}
      </span>
    </div>
  );
}

// ── Priority Tag ─────────────────────────────────────────────

function PriorityTag({ priority }: { priority: string }) {
  const variant =
    priority === 'High' ? 'danger' : priority === 'Medium' ? 'warning' : 'neutral';
  return <Badge variant={variant} className="text-[10px]">{priority}</Badge>;
}

// ── Main Viewer ──────────────────────────────────────────────

export function ReportViewer({ report, detailData, clientName, dataQuality }: ReportViewerProps) {
  const { showToast } = useToast();
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const detail: ReportDetailData = detailData || SEPTEMBER_REPORT_DETAIL;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    showToast({
      title: 'PDF Export',
      description: 'PDF download will be available when report export is connected.',
      type: 'info',
    });
  };

  const sections = report.sections;

  return (
    <div className="pb-12">
      {/* App actions bar — hidden in print */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Link
          href="/reports"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Reports
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<FileDown className="h-3.5 w-3.5" />}
            onClick={handleDownloadPdf}
          >
            Download PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Printer className="h-3.5 w-3.5" />}
            onClick={handlePrint}
          >
            Print
          </Button>
        </div>
      </div>

      {/* Report Document */}
      <div className="max-w-[1100px] mx-auto space-y-5 print:space-y-4 print:max-w-none">
        {/* Partial Report Note */}
        {report.status === 'Partial' && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 dark:text-amber-300 flex items-start gap-2.5 print:border print:border-amber-400">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">Data Coverage: Partial</p>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                {dataQuality && typeof dataQuality === 'object' && ('notes' in dataQuality || 'issues' in dataQuality)
                  ? String((dataQuality as Record<string, unknown>).notes || (dataQuality as Record<string, unknown>).issues)
                  : 'Some provider metrics or ranking snapshots had partial coverage for this period. Metric deltas should be evaluated as directional.'}
              </p>
            </div>
          </div>
        )}

        {/* ── Cover / Header ──────────────────────── */}
        <div className="rounded-xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 p-8 sm:p-10 text-white dark:from-slate-900 dark:via-slate-900 dark:to-blue-950 print:bg-white print:from-white print:to-white print:text-slate-900 print:border print:border-slate-300 print:p-6">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-300 dark:text-blue-400 print:text-blue-700">
              {clientName?.toUpperCase() || 'BRAND / CLIENT'}
            </p>
            {report.status === 'Partial' && (
              <Badge variant="warning" className="text-[10px]">
                Partial Report
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight print:text-slate-900">
            SEO Performance Report
          </h1>
          <p className="text-lg font-semibold text-slate-300 mt-1 dark:text-slate-400 print:text-slate-600">
            {report.title.replace(' SEO Report', '')}
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-slate-400 print:text-slate-500 font-medium">Reporting Period</p>
              <p className="font-mono font-semibold mt-0.5 print:text-slate-900">
                {formatReportPeriod(report.periodStart, report.periodEnd)}
              </p>
            </div>
            <div>
              <p className="text-slate-400 print:text-slate-500 font-medium">Generated</p>
              <p className="font-mono font-semibold mt-0.5 print:text-slate-900">
                {formatReportDate(report.generatedAt)}
              </p>
            </div>
            <div>
              <p className="text-slate-400 print:text-slate-500 font-medium">Prepared by</p>
              <p className="font-semibold mt-0.5 print:text-slate-900">BrandSure SEO</p>
            </div>
          </div>
        </div>

        {/* ── Table of Contents ───────────────────── */}
        <div className="hidden lg:block rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800/60 dark:bg-slate-900/50 print:hidden">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Report Contents
          </p>
          <div className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <a
                key={s}
                href={`#${s.toLowerCase().replace(/[\s/]+/g, '-')}`}
                className="text-[11px] rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-blue-950/30 dark:hover:text-blue-300"
              >
                {s}
              </a>
            ))}
          </div>
        </div>

        {/* ── Executive Summary ───────────────────── */}
        {sections.includes('Executive Summary') && (
          <ReportSection id="executive-summary" title="Executive Summary" icon={<Target className="h-4 w-4" />}>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed print:text-slate-800">
              {detail.executiveSummary}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <MetricBlock
                label="Organic Clicks"
                value={detail.kpis.organicClicks.value}
                change={detail.kpis.organicClicks.change}
              />
              <MetricBlock
                label="Impressions"
                value={detail.kpis.impressions.value}
                change={detail.kpis.impressions.change}
              />
              <MetricBlock
                label="Avg. Position"
                value={detail.kpis.avgPosition.value}
                change={detail.kpis.avgPosition.change}
                isPosition
              />
              <MetricBlock
                label="Conversions"
                value={detail.kpis.conversions.value}
                change={detail.kpis.conversions.change}
              />
            </div>
          </ReportSection>
        )}

        {/* ── Organic Performance ─────────────────── */}
        {sections.includes('Organic Performance') && (
          <ReportSection id="organic-performance" title="Organic Performance" icon={<TrendingUp className="h-4 w-4" />}>
            <div className="h-56 w-full print:h-44">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={detail.performance}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="reportClicksGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={5} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-lg text-xs dark:border-slate-800 dark:bg-slate-900">
                              <p className="font-medium text-slate-500 text-[10px]">{label}</p>
                              <p className="mt-1 font-bold text-slate-900 dark:text-white font-mono text-sm">
                                {(payload[0].value as number).toLocaleString()} clicks
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="clicks"
                      stroke="#1d4ed8"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#reportClicksGrad)"
                      activeDot={{ r: 4, fill: '#1d4ed8' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-100/50 rounded-lg animate-pulse dark:bg-slate-800/40">
                  <span className="text-xs text-slate-400">Loading chart...</span>
                </div>
              )}
            </div>
            <p className="mt-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed print:text-slate-700">
              {detail.performanceSummary}
            </p>
          </ReportSection>
        )}

        {/* ── Rankings ────────────────────────────── */}
        {sections.includes('Rankings') && (
          <ReportSection id="rankings" title="Ranking Performance" icon={<TrendingUp className="h-4 w-4" />}>
            <div className="flex flex-wrap gap-2 mb-5">
              <StatPill label="Tracked Keywords" value={detail.rankings.tracked} />
              <StatPill label="Top 3" value={detail.rankings.top3} color="text-emerald-600 dark:text-emerald-400" />
              <StatPill label="Top 10" value={detail.rankings.top10} color="text-blue-600 dark:text-blue-400" />
              <StatPill label="Improved" value={detail.rankings.improved} color="text-emerald-600 dark:text-emerald-400" />
              <StatPill label="Declined" value={detail.rankings.declined} color="text-red-600 dark:text-red-400" />
              <StatPill label="New" value={detail.rankings.newRankings} />
              <StatPill label="Dropped Out" value={detail.rankings.droppedOut} color="text-red-600 dark:text-red-400" />
            </div>

            {/* Ranking Distribution Chart */}
            <div className="mb-5">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-2">
                Ranking Distribution
              </p>
              <div className="h-36 w-full print:h-28">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={RANKING_DISTRIBUTION} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.4} />
                      <XAxis dataKey="range" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="rounded-lg border border-slate-200 bg-white p-2 shadow-lg text-xs dark:border-slate-800 dark:bg-slate-900">
                                <p className="font-bold text-slate-900 dark:text-white">{label}: {payload[0].value} keywords</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {RANKING_DISTRIBUTION.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-100/50 rounded-lg animate-pulse dark:bg-slate-800/40">
                    <span className="text-xs text-slate-400">Loading chart...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Gains & Losses tables */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" /> Top Ranking Gains
                </p>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="text-left py-1.5 font-medium text-slate-500 text-[10px]">Keyword</th>
                      <th className="text-center py-1.5 font-medium text-slate-500 text-[10px]">Prev</th>
                      <th className="text-center py-1.5 font-medium text-slate-500 text-[10px]">Current</th>
                      <th className="text-right py-1.5 font-medium text-slate-500 text-[10px]">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.rankingGains.map((item) => (
                      <tr key={item.keyword} className="border-b border-slate-50 dark:border-slate-800/40">
                        <td className="py-1.5 text-slate-800 dark:text-slate-200 print:text-slate-800">{item.keyword}</td>
                        <td className="py-1.5 text-center font-mono text-slate-500">#{item.previous}</td>
                        <td className="py-1.5 text-center font-mono font-semibold text-slate-800 dark:text-white">#{item.current}</td>
                        <td className="py-1.5 text-right font-mono text-emerald-600 dark:text-emerald-400">↑{item.change}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 mb-2 flex items-center gap-1">
                  <ArrowDownRight className="h-3 w-3" /> Top Ranking Losses
                </p>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="text-left py-1.5 font-medium text-slate-500 text-[10px]">Keyword</th>
                      <th className="text-center py-1.5 font-medium text-slate-500 text-[10px]">Prev</th>
                      <th className="text-center py-1.5 font-medium text-slate-500 text-[10px]">Current</th>
                      <th className="text-right py-1.5 font-medium text-slate-500 text-[10px]">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.rankingLosses.map((item) => (
                      <tr key={item.keyword} className="border-b border-slate-50 dark:border-slate-800/40">
                        <td className="py-1.5 text-slate-800 dark:text-slate-200 print:text-slate-800">{item.keyword}</td>
                        <td className="py-1.5 text-center font-mono text-slate-500">#{item.previous}</td>
                        <td className="py-1.5 text-center font-mono font-semibold text-slate-800 dark:text-white">#{item.current}</td>
                        <td className="py-1.5 text-right font-mono text-red-600 dark:text-red-400">↓{Math.abs(item.change)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </ReportSection>
        )}

        {/* ── Keywords ────────────────────────────── */}
        {sections.includes('Keywords') && (
          <ReportSection id="keywords" title="Keyword Performance" icon={<Search className="h-4 w-4" />}>
            <div className="flex flex-wrap gap-2 mb-5">
              <StatPill label="Keyword Opportunities" value={detail.keywords.opportunities} />
              <StatPill label="High Priority" value={detail.keywords.highPriority} color="text-red-600 dark:text-red-400" />
              <StatPill label="New Opportunities" value={detail.keywords.newOpportunities} color="text-blue-600 dark:text-blue-400" />
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left py-1.5 font-medium text-slate-500 text-[10px]">Keyword</th>
                  <th className="text-right py-1.5 font-medium text-slate-500 text-[10px]">Volume</th>
                  <th className="text-right py-1.5 font-medium text-slate-500 text-[10px]">Difficulty</th>
                  <th className="text-left py-1.5 font-medium text-slate-500 text-[10px] pl-3">Position</th>
                  <th className="text-right py-1.5 font-medium text-slate-500 text-[10px]">Opportunity</th>
                </tr>
              </thead>
              <tbody>
                {detail.keywordItems.map((item) => (
                  <tr key={item.keyword} className="border-b border-slate-50 dark:border-slate-800/40">
                    <td className="py-2 text-slate-800 dark:text-slate-200 font-medium print:text-slate-800">{item.keyword}</td>
                    <td className="py-2 text-right font-mono text-slate-600 dark:text-slate-300">{item.volume}</td>
                    <td className="py-2 text-right font-mono text-slate-600 dark:text-slate-300">{item.difficulty}</td>
                    <td className="py-2 text-left pl-3 font-mono text-slate-600 dark:text-slate-300">{item.position}</td>
                    <td className="py-2 text-right">
                      <PriorityTag priority={item.opportunity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ReportSection>
        )}

        {/* ── Products ────────────────────────────── */}
        {sections.includes('Products') && (
          <ReportSection id="products" title="Product SEO" icon={<Package className="h-4 w-4" />}>
            <div className="flex flex-wrap gap-2 mb-5">
              <StatPill label="Products" value={detail.products.total} />
              <StatPill label="Healthy" value={detail.products.healthy} color="text-emerald-600 dark:text-emerald-400" />
              <StatPill label="Needs Attention" value={detail.products.needsAttention} color="text-amber-600 dark:text-amber-400" />
              <StatPill label="Critical" value={detail.products.critical} color="text-red-600 dark:text-red-400" />
            </div>
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-3">
              Priority Product Issues
            </p>
            <div className="space-y-3">
              {detail.productItems.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30 print:border-slate-200 print:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 print:text-slate-800">
                      {item.name}
                    </p>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-slate-500">SEO Health:</span>
                      <span
                        className={cn(
                          'font-bold font-mono',
                          item.health >= 80
                            ? 'text-emerald-600'
                            : item.health >= 60
                            ? 'text-amber-600'
                            : 'text-red-600'
                        )}
                      >
                        {item.health}
                      </span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-500">Issues: {item.issues}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3 text-amber-500" />
                    {item.mainIssue}
                  </p>
                </div>
              ))}
            </div>
          </ReportSection>
        )}

        {/* ── Competitors ─────────────────────────── */}
        {sections.includes('Competitors') && (
          <ReportSection id="competitors" title="Competitor Intelligence" icon={<Users className="h-4 w-4" />}>
            <div className="flex flex-wrap gap-2 mb-5">
              <StatPill label="Monitored" value={detail.competitors.monitored} />
              <StatPill label="Keyword Gaps" value={detail.competitors.keywordGaps} color="text-amber-600 dark:text-amber-400" />
              <StatPill label="Important Changes" value={detail.competitors.importantChanges} color="text-blue-600 dark:text-blue-400" />
            </div>
            <div className="space-y-3">
              {detail.competitorItems.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30 print:border-slate-200 print:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 print:text-slate-800">
                      {item.name}
                    </p>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-slate-500">Keyword Gaps: <strong className="text-amber-600">{item.keywordGaps}</strong></span>
                      <span className="text-slate-400">|</span>
                      <span className="text-slate-500">Ranking Changes: {item.rankingChanges}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                    Website Signals: {item.signal}
                  </p>
                </div>
              ))}
            </div>
          </ReportSection>
        )}

        {/* ── Opportunities ───────────────────────── */}
        {sections.includes('Opportunities') && (
          <ReportSection id="opportunities" title="Opportunities" icon={<TrendingUp className="h-4 w-4" />}>
            <div className="space-y-3">
              {detail.opportunities.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30 print:border-slate-200 print:bg-white"
                >
                  <PriorityTag priority={item.priority} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 print:text-slate-800">
                      {item.title}
                    </p>
                    <div className="flex items-center gap-4 mt-1 text-[11px] text-slate-500">
                      <span>Potential: {item.potential}</span>
                      <span>Source: {item.source}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ReportSection>
        )}

        {/* ── Work Completed ──────────────────────── */}
        {(sections.includes('Work Completed') || sections.includes('Tasks / Work Completed')) && (
          <ReportSection id="work-completed" title="Work Completed" icon={<CheckCircle2 className="h-4 w-4" />}>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 print:text-slate-700">
              <strong className="font-mono">{detail.tasks.completed}</strong> tasks completed during this reporting period.
            </p>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left py-1.5 font-medium text-slate-500 text-[10px]">Task</th>
                  <th className="text-left py-1.5 font-medium text-slate-500 text-[10px]">Type</th>
                  <th className="text-right py-1.5 font-medium text-slate-500 text-[10px]">Completed</th>
                </tr>
              </thead>
              <tbody>
                {detail.taskItems.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-50 dark:border-slate-800/40">
                    <td className="py-1.5 text-slate-800 dark:text-slate-200 print:text-slate-800">{item.task}</td>
                    <td className="py-1.5 text-slate-500">{item.type}</td>
                    <td className="py-1.5 text-right font-mono text-slate-500">{item.completedDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ReportSection>
        )}

        {/* ── Approvals Summary ───────────────────── */}
        {sections.includes('Approvals Summary') && (
          <ReportSection id="approvals-summary" title="Approvals Summary" icon={<CheckCircle2 className="h-4 w-4" />}>
            <div className="flex flex-wrap gap-2">
              <StatPill label="Approved for Implementation" value={detail.approvals.approved} color="text-emerald-600 dark:text-emerald-400" />
              <StatPill label="Rejected" value={detail.approvals.rejected} color="text-red-600 dark:text-red-400" />
              <StatPill label="Pending" value={detail.approvals.pending} color="text-amber-600 dark:text-amber-400" />
            </div>
          </ReportSection>
        )}

        {/* ── Recommended Actions ─────────────────── */}
        {sections.includes('Recommended Actions') && (
          <ReportSection id="recommended-actions" title="Recommended Actions" icon={<Target className="h-4 w-4" />}>
            <ol className="space-y-3">
              {detail.recommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30 print:border-slate-200 print:bg-white"
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-slate-200 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200 shrink-0 mt-0.5 print:bg-slate-200 print:text-slate-700">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <PriorityTag priority={rec.priority} />
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 print:text-slate-800">
                        {rec.title}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed print:text-slate-700">
                      Why: {rec.reason}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                      {rec.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </ReportSection>
        )}

        {/* ── Report Footer ──────────────────────── */}
        <div className="rounded-xl border border-slate-200/80 bg-white/80 px-5 py-4 dark:border-slate-800/60 dark:bg-slate-900/50 print:border print:border-slate-200 print:bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-700 dark:text-slate-200 print:text-slate-800">
                BrandSure SEO
              </p>
              <p>Client: Wexley</p>
              <p>Report Period: {report.title.replace(' SEO Report', '')}</p>
              <p>Generated: {formatReportDate(report.generatedAt)}</p>
            </div>
            <p className="text-[10px] text-slate-400 italic print:text-slate-500">
              Confidential — Client Use
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
