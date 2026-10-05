"use client";

import * as React from "react";
import {
  TrendingUp,
  KeyRound,
  SlidersHorizontal,
  RefreshCw,
  Sparkles,
  Download,
  Globe,
  Mail,
  Lock,
  ShieldCheck,
  Eye,
  Target,
  MousePointerClick,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { IntegrationCard } from "@/components/clients/integration-card";
import { ClientSelector } from "@/components/layout/client-selector";
import {
  ROLE_DEFINITIONS,
  type ClientRole,
} from "@/data/mock-clients";
import { WEXLEY_DASHBOARD_DATA } from "@/data/mock-dashboard";
import { RankingHealthPanel } from "@/components/dashboard/ranking-health-panel";
import { OpportunitiesPanel } from "@/components/dashboard/opportunities-panel";
import { ImportantAlertsPanel } from "@/components/dashboard/important-alerts-panel";
import { ManagerComposer } from "@/components/manager/manager-composer";
import { KeywordInsightBlock } from "@/components/manager/keyword-insight";
import { RecommendedActionBlock } from "@/components/manager/recommended-action";
import { Sources } from "@/components/manager/sources";
import { MOCK_KEYWORDS } from "@/data/mock-keywords";
import { KeywordRow } from "@/components/keywords/keyword-row";
import { MOCK_RANKINGS, WEXLEY_RANKING_KPIS, WEXLEY_RANKING_DISTRIBUTION } from "@/data/mock-rankings";
import { RankingRow } from "@/components/rankings/ranking-row";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import { ProductRow } from "@/components/products/product-row";
import { ProductHealth } from "@/components/products/product-health";
import { ChangeEvidenceBadge } from "@/components/competitors/change-evidence-badge";
import { MOCK_OPPORTUNITIES, PRIMARY_OPPORTUNITY_DETAIL } from "@/data/mock-opportunities";
import { OpportunityPriorityBadge } from "@/components/opportunities/opportunity-priority-badge";
import { OpportunityRow } from "@/components/opportunities/opportunity-row";
import { OpportunityRecommendation } from "@/components/opportunities/opportunity-recommendation";
import { MOCK_TASKS } from "@/data/mock-tasks";
import { TasksList } from "@/components/tasks/tasks-list";
import { TaskCard } from "@/components/tasks/task-card";
import { MOCK_APPROVALS } from "@/data/mock-approvals";
import { ChangeComparison } from "@/components/approvals/change-comparison";
import { ApprovalPriorityBadge } from "@/components/approvals/approval-priority-badge";
import { MOCK_REPORTS, SEPTEMBER_REPORT_DETAIL, formatReportDate, formatReportPeriod } from "@/data/mock-reports";

// Base UI Primitives
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Radio } from "@/components/ui/radio";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator, type StatusType } from "@/components/ui/status-indicator";
import { Tooltip } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// Shared Data & System Components
import { PageHeader } from "@/components/shared/page-header";
import { MetricCard } from "@/components/shared/metric-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { FilterBar } from "@/components/shared/filter-bar";
import { ChartCard } from "@/components/shared/chart-card";
import { AlertCard } from "@/components/shared/alert-card";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton, TableSkeleton } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";

// Realistic SEO Mock Data
interface SeoKeywordRow {
  [key: string]: unknown;
  id: string;
  keyword: string;
  position: number;
  previousPosition: number;
  change: number;
  searchVolume: string;
  product: string;
  competitor: string;
  client: string;
  status: StatusType;
}

const MOCK_SEO_DATA: SeoKeywordRow[] = [
  {
    id: "1",
    keyword: "custom sofa bangalore",
    position: 8,
    previousPosition: 14,
    change: 6,
    searchVolume: "4,400",
    product: "Linea Luxury Sofa",
    competitor: "Estre",
    client: "Wexley",
    status: "Active",
  },
  {
    id: "2",
    keyword: "teak wood dining table online",
    position: 3,
    previousPosition: 5,
    change: 2,
    searchVolume: "2,900",
    product: "Nordic Teak Table",
    competitor: "UrbanLadder",
    client: "Wexley",
    status: "Active",
  },
  {
    id: "3",
    keyword: "minimalist fabric armchair",
    position: 12,
    previousPosition: 9,
    change: -3,
    searchVolume: "1,600",
    product: "Modena Lounge Chair",
    competitor: "Pepperfry",
    client: "Wexley",
    status: "Pending",
  },
  {
    id: "4",
    keyword: "ergonomic office desk solid wood",
    position: 5,
    previousPosition: 5,
    change: 0,
    searchVolume: "3,200",
    product: "Apex Workstation",
    competitor: "Wakefit",
    client: "Wexley",
    status: "Active",
  },
  {
    id: "5",
    keyword: "luxury marble center table",
    position: 19,
    previousPosition: 26,
    change: 7,
    searchVolume: "1,100",
    product: "Carrara Centerpiece",
    competitor: "Estre",
    client: "Wexley",
    status: "Running",
  },
];

export default function UiPreviewPage() {
  const { showToast } = useToast();

  // Dialog & Drawer state
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  // Table state
  const tableData = MOCK_SEO_DATA;
  const [selectedIds, setSelectedIds] = React.useState<Set<string | number>>(new Set(["1"]));
  const [sortKey, setSortKey] = React.useState<string>("position");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isTableLoading, setIsTableLoading] = React.useState(false);

  // Filter bar state
  const [searchValue, setSearchValue] = React.useState("");

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const columns: Column<SeoKeywordRow>[] = [
    {
      key: "keyword",
      header: "Target Keyword",
      sortable: true,
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {row.keyword}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            Vol: {row.searchVolume}/mo
          </span>
        </div>
      ),
    },
    {
      key: "position",
      header: "Rank",
      sortable: true,
      align: "center",
      render: (row) => (
        <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
          #{row.position}
        </span>
      ),
    },
    {
      key: "change",
      header: "Position Movement",
      sortable: true,
      align: "center",
      render: (row) => {
        const isUp = row.change > 0;
        const isDown = row.change < 0;
        return (
          <span
            className={`inline-flex items-center gap-1 font-mono text-xs font-semibold px-2 py-0.5 rounded ${isUp
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                : isDown
                  ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              }`}
          >
            {isUp && `+${row.change} ↑`}
            {isDown && `${row.change} ↓`}
            {!isUp && !isDown && "0 —"}
          </span>
        );
      },
    },
    {
      key: "product",
      header: "Product Target",
      render: (row) => (
        <span className="text-slate-700 dark:text-slate-300 font-medium">
          {row.product}
        </span>
      ),
    },
    {
      key: "competitor",
      header: "Leading Competitor",
      render: (row) => (
        <Badge variant="neutral" className="font-mono text-[11px]">
          {row.competitor}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusIndicator status={row.status} />,
    },
  ];

  return (
    <div className="space-y-10 pb-16">
      {/* 1. Page Header Preview */}
      <PageHeader
        title="UI Design System & Component Showcase"
        description="Interactive visual test harness for BrandSure SEO Phase 1 design tokens, controls, and data patterns."
        lastUpdated="Today 5:30 PM"
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "UI Preview" },
        ]}
        badge={<Badge variant="default">Phase 1 Complete</Badge>}
        primaryAction={
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              showToast({
                title: "Primary Action Triggered",
                description: "Design system toast alert working properly.",
                type: "success",
              })
            }
            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
          >
            Test Action
          </Button>
        }
        secondaryActions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsTableLoading(true);
              setTimeout(() => setIsTableLoading(false), 900);
            }}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh Data
          </Button>
        }
      />

      {/* 2. Metric Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            A. Metric Cards
          </h2>
          <span className="text-xs text-slate-400">Desktop 4-column KPI grid</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Keywords"
            value="1,842"
            change="+12.4%"
            changeType="positive"
            comparisonText="vs previous period"
            icon={KeyRound}
            onClick={() =>
              showToast({ title: "Metric Clicked", description: "Navigating to Keywords...", type: "info" })
            }
          />
          <MetricCard
            title="Top 10 Rankings"
            value="348"
            change="+28"
            changeType="positive"
            comparisonText="new in top 10"
            icon={TrendingUp}
          />
          <MetricCard
            title="Avg Position"
            value="14.2"
            change="-1.8"
            changeType="negative"
            comparisonText="drop across 8 queries"
            icon={SlidersHorizontal}
          />
          <MetricCard
            title="Catalog Coverage"
            value="92.6%"
            change="0.0%"
            changeType="neutral"
            comparisonText="all pages indexed"
            icon={Globe}
          />
        </div>
      </section>

      {/* 3. Filter Bar & Data Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            B. Data Table & Filter Bar
          </h2>
          <span className="text-xs text-slate-400">Sortable columns & multi-select</span>
        </div>

        <FilterBar
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onSearchClear={() => setSearchValue("")}
          activeFilterCount={1}
          onResetFilters={() => setSearchValue("")}
        >
          <div className="w-36">
            <Select defaultValue="all">
              <option value="all">All Intent</option>
              <option value="commercial">Commercial</option>
              <option value="informational">Informational</option>
              <option value="transactional">Transactional</option>
            </Select>
          </div>
          <div className="w-32">
            <Select defaultValue="wexley">
              <option value="wexley">Client: Wexley</option>
              <option value="ravencraft">Ravencraft</option>
            </Select>
          </div>
        </FilterBar>

        <DataTable
          columns={columns}
          data={tableData}
          keyField="id"
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          isLoading={isTableLoading}
          actions={(row) => (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() =>
                  showToast({
                    title: `Inspecting ${row.keyword}`,
                    description: `Client: ${row.client} • Current Rank #${row.position}`,
                    type: "info",
                  })
                }
              >
                Inspect
              </Button>
            </div>
          )}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={4}
          totalItems={20}
          pageSize={5}
          onPageChange={setCurrentPage}
        />
      </section>

      {/* 4. Chart Card & Alert Cards */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Ranking Movement Trends"
            description="Weekly progression of top ranking positions across high-intent keywords."
            selectedPeriod="30 Days"
          />
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            System Alerts
          </h3>
          <AlertCard
            severity="critical"
            title="Critical SERP Volatility"
            description="Sudden rank drop of 6 positions detected for 'custom sofa bangalore'."
            timestamp="10m ago"
            entity="Rankings"
            actionText="Audit Page"
            onAction={() =>
              showToast({ title: "Audit initiated", description: "SEO Manager bot running check...", type: "warning" })
            }
          />
          <AlertCard
            severity="warning"
            title="Content Staleness Warning"
            description="Product page metadata has not been refreshed in over 45 days."
            timestamp="1h ago"
            entity="Products"
          />
          <AlertCard
            severity="success"
            title="Sitemap Synced"
            description="All 142 catalog URLs successfully crawled with no broken links."
            timestamp="3h ago"
          />
        </div>
      </section>

      <Separator />

      {/* 5. Base UI Controls (Buttons, Inputs, Selects, Radios, Checkboxes) */}
      <section className="space-y-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          C. Base UI Controls
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Button Variants */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Buttons & Sizes</CardTitle>
              <CardDescription>All CVA variants with hover and focus rings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm">Primary Sm</Button>
                <Button variant="secondary" size="sm">Secondary</Button>
                <Button variant="outline" size="sm">Outline</Button>
                <Button variant="ghost" size="sm">Ghost</Button>
                <Button variant="destructive" size="sm">Destructive</Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button variant="primary" isLoading size="sm">Saving</Button>
                <Button variant="primary" disabled size="sm">Disabled</Button>
                <Tooltip content="Quick export keywords">
                  <Button variant="outline" size="sm" leftIcon={<Download className="h-3 w-3" />}>
                    Export
                  </Button>
                </Tooltip>
              </div>
            </CardContent>
          </Card>

          {/* Form Inputs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Inputs & Textarea</CardTitle>
              <CardDescription>Default, focus, error, and leading icon states.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Enter client domain..."
                leftIcon={<Globe className="h-4 w-4" />}
                defaultValue="wexley.in"
              />
              <Input
                placeholder="Meta title error example"
                defaultValue="Too short"
                error
                errorMessage="Title must be between 50-60 characters."
              />
              <Textarea
                placeholder="Target meta description..."
                defaultValue="Handcrafted luxury furniture and bespoke home accents designed for modern living in Bangalore."
              />
            </CardContent>
          </Card>

          {/* Selection Controls & Badges */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Badges & Status Dots</CardTitle>
              <CardDescription>Semantic badges and live status indicators.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="default">Default</Badge>
                <Badge variant="neutral">Neutral</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="danger">Danger</Badge>
                <Badge variant="info">Info</Badge>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <StatusIndicator status="Connected" />
                <StatusIndicator status="Active" />
                <StatusIndicator status="Running" />
                <StatusIndicator status="Pending" />
                <StatusIndicator status="Failed" />
                <StatusIndicator status="Disconnected" />
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Checkbox label="Enable automatic SERP polling" defaultChecked />
                <Radio label="Instant notification via email" defaultChecked />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 6. Tabs, Modals, Drawers & Interactive Triggers */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          D. Overlay & Navigation Primitives
        </h2>

        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDialogOpen(true)}
              >
                Open Test Dialog / Modal
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDrawerOpen(true)}
              >
                Open Test Drawer / Sheet
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  showToast({
                    title: "Keyword Tracked",
                    description: "Added 'custom sofa bangalore' to Wexley monitoring list.",
                    type: "success",
                  })
                }
              >
                Trigger Success Toast
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  showToast({
                    title: "Sync Warning",
                    description: "Google Search Console API token expires in 4 days.",
                    type: "warning",
                  })
                }
              >
                Trigger Warning Toast
              </Button>
            </div>

            <Separator />

            {/* Tabs Demonstration */}
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="technical">Technical Health</TabsTrigger>
                <TabsTrigger value="competitors">Competitors</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Tab: Overview Content
                  </p>
                  <p className="mt-1">
                    Displaying primary client metrics, ranking changes, and automated SEO recommendations.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="technical">
                <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Tab: Technical Health Content
                  </p>
                  <p className="mt-1">
                    Core Web Vitals, 404 detections, canonical health checks, and schema validation.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="competitors">
                <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Tab: Competitor Benchmarks
                  </p>
                  <p className="mt-1">
                    Direct domain keyword overlap with Estre, UrbanLadder, and Pepperfry.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>

      {/* 7. System States (Empty & Error States) */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          E. System States (Empty, Search Empty & Error)
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <EmptyState
            title="No keyword data yet"
            description="Run your first automated keyword research job to discover search opportunities."
            actionText="Run Research"
            onAction={() =>
              showToast({ title: "Job Queued", description: "Keyword discovery job sent to worker queue.", type: "info" })
            }
          />

          <EmptyState
            isSearchEmpty
            title="No matching queries"
            description="No keywords match your filter parameters. Try clearing applied filters."
            actionText="Clear Filters"
            onAction={() => showToast({ title: "Filters cleared", type: "info" })}
          />

          <ErrorState
            title="Unable to load ranking data"
            message="The GSC reporting endpoint returned a rate-limit status. Retry in a moment."
            errorCode="ERR_GSC_429_LIMIT"
            onRetry={() => showToast({ title: "Retrying connection...", type: "warning" })}
          />
        </div>
      </section>

      {/* 8. Skeletons */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          F. Skeleton Loading States
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <TableSkeleton rows={3} columns={5} />
      </section>

      <Separator />

      {/* ======================================================== */}
      {/* 9. PHASE 2 SHOWCASE — LOGIN, CLIENT WORKSPACE & ONBOARDING */}
      {/* ======================================================== */}
      <section className="space-y-8">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              G. UI Phase 2 — Login, Client Workspace & Onboarding Components
            </h2>
            <Badge variant="default">Phase 2 Active</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Component primitives and patterns powering multi-client access, authentication, onboarding wizard, and connector states.
          </p>
        </div>

        {/* 1. Login Form Card Preview & Client Selector Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Login Form Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">1. Login Form Card</CardTitle>
              <CardDescription>
                Responsive auth card with validation, password toggle, and Google SSO.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <div className="flex items-center gap-2 pb-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-xs">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-none">
                    BrandSure SEO
                  </h4>
                  <span className="text-[10px] text-slate-400">SEO Automation Platform</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Email
                </label>
                <Input
                  defaultValue="akhil@brandsure.example"
                  leftIcon={<Mail className="h-3.5 w-3.5" />}
                  className="mt-1 h-8 text-xs"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <span className="text-[10px] text-blue-600 hover:underline cursor-pointer">
                    Forgot password?
                  </span>
                </div>
                <Input
                  type="password"
                  defaultValue="••••••••••••"
                  leftIcon={<Lock className="h-3.5 w-3.5" />}
                  rightIcon={<Eye className="h-3.5 w-3.5 text-slate-400 cursor-pointer" />}
                  className="mt-1 h-8 text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <Checkbox label="Remember me" defaultChecked className="text-xs" />
              </div>

              <Button variant="primary" size="sm" className="w-full h-8 text-xs">
                Sign In
              </Button>

              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-white px-2 text-slate-400 dark:bg-slate-900 font-medium">
                    OR
                  </span>
                </div>
              </div>

              <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                Continue with Google
              </Button>
            </CardContent>
          </Card>

          {/* Client Selector & Context Preview */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">2. Topbar Client Selector</CardTitle>
                <CardDescription>
                  Multi-client workspace switcher with domain, status badges, and management links.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40">
                  <span className="text-[11px] text-slate-400 block mb-2 font-semibold uppercase">
                    Interactive Topbar Control:
                  </span>
                  <ClientSelector />
                </div>

                <div className="text-xs space-y-2 text-slate-600 dark:text-slate-400">
                  <p>
                    <strong>Visual concept:</strong> Clearly demonstrates that one authenticated user can access multiple client workspaces (e.g. Wexley, Ravencraft), each with specific roles.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link href="/clients">
                      <Button variant="outline" size="sm" className="h-7 text-xs">
                        Open Client List (/clients)
                      </Button>
                    </Link>
                    <Link href="/clients/new">
                      <Button variant="primary" size="sm" className="h-7 text-xs">
                        Open Add Client Wizard (/clients/new)
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Client Card Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">3. Client Workspace Card</CardTitle>
                <CardDescription>
                  Grid card view for client workspaces.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 font-bold text-xs">
                        W
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                          Wexley
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400">
                          wexley.in
                        </span>
                      </div>
                    </div>
                    <StatusIndicator status="Active" label="Active" />
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Badge variant="default" className="text-[10px]">
                      Agency Admin
                    </Badge>
                    <span className="text-[11px] text-slate-500 font-mono">
                      3/3 Connected
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 2. Integration Card States (Connected, Action Required, Error, Not Connected) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                4. Integration Card States (Client Data Sources)
              </h3>
              <p className="text-xs text-slate-400">
                Four distinct visual states: Connected, Action Required, Error, and Not Connected.
              </p>
            </div>
            <Link href="/clients/wexley/integrations">
              <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600">
                View Full Page →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Connected */}
            <IntegrationCard
              integration={{
                id: "gsc-preview",
                provider: "gsc",
                name: "Google Search Console",
                description: "Monitor search performance and indexed queries.",
                status: "Connected",
                property: "sc-domain:wexley.in",
                account: "marketing@wexley.example",
                lastSync: "20m ago",
              }}
              onManage={() => showToast({ title: "Manage property triggered", type: "info" })}
            />

            {/* 2. Action Required */}
            <IntegrationCard
              integration={{
                id: "ga4-preview",
                provider: "ga4",
                name: "Google Analytics 4",
                description: "Track conversions, landing sessions, and events.",
                status: "Action Required",
                errorMessage: "OAuth access expired.",
              }}
              onReconnect={() => showToast({ title: "Reconnect triggered", type: "warning" })}
            />

            {/* 3. Error */}
            <IntegrationCard
              integration={{
                id: "shopify-preview",
                provider: "shopify",
                name: "Shopify Store",
                description: "Catalog and inventory handle synchronization.",
                status: "Error",
                errorMessage: "Unable to sync store catalog.",
              }}
              onRetry={() => showToast({ title: "Retry initiated", type: "info" })}
            />

            {/* 4. Not Connected */}
            <IntegrationCard
              integration={{
                id: "gsc-disconnected",
                provider: "gsc",
                name: "Google Search Console",
                description: "Organic impressions and rankings.",
                status: "Not Connected",
              }}
              onConnect={() => showToast({ title: "Connect modal requested", type: "info" })}
            />
          </div>
        </div>

        {/* 3. User Roles, Role Descriptions & Invitation Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Role Badges & Descriptions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">5. User Roles & Permission Descriptions</CardTitle>
              <CardDescription>
                Tiered permission badges with contextual SaaS descriptions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(Object.keys(ROLE_DEFINITIONS) as ClientRole[]).map((r) => {
                const def = ROLE_DEFINITIONS[r];
                return (
                  <div
                    key={r}
                    className="flex items-start justify-between gap-3 p-2.5 rounded-lg border border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={def.badgeVariant} className="text-[10px]">
                          {def.title}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {def.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Invitation & User Rows */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">6. Users & Invitation Table Rows</CardTitle>
                <CardDescription>
                  Active member vs. pending invitation row states.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {/* Active Row */}
                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white font-bold text-xs">
                      A
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white">
                          Akhil
                        </span>
                        <StatusIndicator status="Active" showDotOnly />
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        akhil@brandsure.example
                      </span>
                    </div>
                  </div>
                  <Badge variant="default" className="text-[10px]">
                    Agency Admin
                  </Badge>
                </div>

                {/* Pending Invitation Row */}
                <div className="flex items-center justify-between p-3 rounded-lg border border-amber-200/70 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/20">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-xs dark:bg-amber-950 dark:text-amber-300">
                      S
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
                          seo@wexley.example
                        </span>
                      </div>
                      <Badge variant="warning" className="text-[9px] mt-0.5">
                        Pending Invitation
                      </Badge>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="h-7 text-xs">
                    Resend Invite
                  </Button>
                </div>

                <div className="pt-2 text-right">
                  <Link href="/clients/wexley/users">
                    <Button variant="ghost" size="sm" className="text-xs text-blue-600">
                      Open Wexley Users Page →
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Stepper Progress Demo */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">7. Onboarding Stepper Indicator</CardTitle>
                <CardDescription>
                  5-step progress stepper used in the Add Client wizard.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between py-2">
                  {[
                    { num: 1, label: "Details", status: "completed" },
                    { num: 2, label: "SEO", status: "completed" },
                    { num: 3, label: "Integrations", status: "current" },
                    { num: 4, label: "Users", status: "upcoming" },
                    { num: 5, label: "Review", status: "upcoming" },
                  ].map((s, idx) => (
                    <React.Fragment key={s.num}>
                      {idx > 0 && (
                        <div
                          className={`flex-1 h-[2px] mx-1.5 ${idx <= 2 ? "bg-blue-600" : "bg-slate-200 dark:bg-slate-800"
                            }`}
                        />
                      )}
                      <div className="flex items-center gap-1">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${s.status === "completed"
                              ? "bg-emerald-600 text-white"
                              : s.status === "current"
                                ? "bg-blue-600 text-white ring-2 ring-blue-200"
                                : "bg-slate-100 text-slate-400 dark:bg-slate-800"
                            }`}
                        >
                          {s.status === "completed" ? "✓" : s.num}
                        </div>
                        <span className="hidden sm:inline text-[11px] text-slate-600 dark:text-slate-300">
                          {s.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Separator />

      {/* 11. UI PHASE 3 — MAIN SEO DASHBOARD PREVIEW */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                11. Phase 3 — Main SEO Dashboard Preview
              </h2>
              <Badge variant="default" className="text-[10px]">Phase 3 Built</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Compact visual inspection of primary dashboard units: KPI metric with inverted position logic, ranking health card, opportunity card, and alert row.
            </p>
          </div>
          <Link href="/dashboard">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3 w-3" />}>
              Open Full Dashboard
            </Button>
          </Link>
        </div>

        {/* 1. KPI Metric Example */}
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
            1. KPI Metric Card Sample (Inverted Position & Tooltip)
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              title={WEXLEY_DASHBOARD_DATA.kpis.averagePosition.title}
              value={WEXLEY_DASHBOARD_DATA.kpis.averagePosition.value}
              change={WEXLEY_DASHBOARD_DATA.kpis.averagePosition.change}
              changeType={WEXLEY_DASHBOARD_DATA.kpis.averagePosition.changeType}
              comparisonText={WEXLEY_DASHBOARD_DATA.kpis.averagePosition.comparisonText}
              icon={Target}
              tooltip={WEXLEY_DASHBOARD_DATA.kpis.averagePosition.tooltipText}
            />
            <MetricCard
              title={WEXLEY_DASHBOARD_DATA.kpis.clicks.title}
              value={WEXLEY_DASHBOARD_DATA.kpis.clicks.value}
              change={WEXLEY_DASHBOARD_DATA.kpis.clicks.change}
              changeType={WEXLEY_DASHBOARD_DATA.kpis.clicks.changeType}
              comparisonText={WEXLEY_DASHBOARD_DATA.kpis.clicks.comparisonText}
              icon={MousePointerClick}
              tooltip={WEXLEY_DASHBOARD_DATA.kpis.clicks.tooltipText}
            />
            <MetricCard
              title={WEXLEY_DASHBOARD_DATA.kpis.conversions.title}
              value={WEXLEY_DASHBOARD_DATA.kpis.conversions.value}
              change={WEXLEY_DASHBOARD_DATA.kpis.conversions.change}
              changeType={WEXLEY_DASHBOARD_DATA.kpis.conversions.changeType}
              comparisonText={WEXLEY_DASHBOARD_DATA.kpis.conversions.comparisonText}
              icon={TrendingUp}
              tooltip={WEXLEY_DASHBOARD_DATA.kpis.conversions.tooltipText}
            />
          </div>
        </div>

        {/* 2. Ranking Health Card & 3. Opportunity Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start pt-2">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              2. Ranking Health Card
            </span>
            <RankingHealthPanel data={WEXLEY_DASHBOARD_DATA.rankingHealth} />
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              3. SEO Opportunity Card
            </span>
            <OpportunitiesPanel opportunities={WEXLEY_DASHBOARD_DATA.opportunities.slice(0, 2)} />
          </div>
        </div>

        {/* 4. Alert Row */}
        <div className="pt-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
            4. Important Alert Row
          </span>
          <ImportantAlertsPanel alerts={WEXLEY_DASHBOARD_DATA.alerts.slice(0, 2)} />
        </div>
      </section>

      <Separator />

      {/* 12. SEO Manager Components (Phase 4) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            12. SEO Manager Components (Phase 4)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Intelligent command workspace primitives: composer, embedded insight modules, recommended action accents, and sources.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                1. Central Floating Composer
              </span>
              <ManagerComposer
                clientName="Wexley"
                onSendMessage={(text) => {
                  showToast({
                    title: "Message Dispatched",
                    description: text,
                    type: "info",
                  });
                }}
              />
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                2. Compact Keyword Insight Block
              </span>
              <KeywordInsightBlock
                keyword={{
                  keyword: "sofa bed under 5000",
                  searchVolume: "12.1K",
                  difficulty: 14,
                  intent: "Transactional",
                  currentRank: "Not ranking",
                  opportunity: "High",
                  actionHref: "/keywords",
                }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                3. Recommended Action Block
              </span>
              <RecommendedActionBlock
                action={{
                  id: "rec-preview",
                  priority: "HIGH",
                  title: "Optimize existing Sofa Bed collection before creating another page",
                  description: "This page already has ranking signals for several transactional queries.",
                  relatedEntity: "Collections / Sofa Bed",
                  actionHref: "/keywords",
                }}
                onCreateTask={() => {
                  showToast({
                    title: "Create Task Triggered",
                    description: "Opened side sheet for task creation.",
                    type: "info",
                  });
                }}
              />
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                4. Expandable Sources
              </span>
              <Sources
                sources={[
                  { id: "s-prev-1", name: "SEO-11 Rank Checker", freshness: "Checked today · 5:30 PM", type: "live" },
                  { id: "s-prev-2", name: "SEO-12 Product SEO", freshness: "Updated today", type: "fresh" },
                  { id: "s-prev-3", name: "SEO-13 Competitor Intelligence", freshness: "Updated 2 hours ago", type: "cached" },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* SECTION: UI Phase 5 — Keywords (Preview Snippets) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            UI Phase 5 — Keywords Components
          </h2>
          <p className="text-xs text-slate-500">
            Isolated preview of one keyword row, difficulty state, opportunity badge, and compact drawer metric cell.
          </p>
        </div>

        <div className="space-y-4">
          {/* 1. Keyword Table Row */}
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              1. Single Keyword Table Row
            </span>
            <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-xs">
                <tbody>
                  <KeywordRow
                    keyword={MOCK_KEYWORDS[0]}
                    columns={{
                      keyword: true,
                      volume: true,
                      difficulty: true,
                      cpc: true,
                      intent: true,
                      cluster: true,
                      position: true,
                      change: true,
                      rankingUrl: true,
                      opportunity: true,
                      lastAnalyzed: true,
                      actions: true,
                    }}
                    onRowClick={() => {
                      showToast({
                        title: "Keyword Clicked",
                        description: `Inspecting ${MOCK_KEYWORDS[0].keyword}`,
                        type: "info",
                      });
                    }}
                    onAskManager={() => {
                      showToast({
                        title: "Ask SEO Manager",
                        description: `Navigating to manager with "${MOCK_KEYWORDS[0].keyword}"`,
                        type: "info",
                      });
                    }}
                    onCreateTask={() => {
                      showToast({
                        title: "Task Queued",
                        description: `Task created for "${MOCK_KEYWORDS[0].keyword}"`,
                        type: "success",
                      });
                    }}
                  />
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* 2. Difficulty State */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                2. Difficulty State
              </span>
              <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500">KD Rating</span>
                  <p className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">18 / 100</p>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/60 dark:border-emerald-800">
                  Easy
                </span>
              </div>
            </div>

            {/* 3. Opportunity Badge */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                3. Opportunity Badge
              </span>
              <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500">Priority Tier</span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">High Conversion Fit</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  High Opportunity
                </span>
              </div>
            </div>

            {/* 4. Compact Drawer Metric */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                4. Compact Drawer Metric
              </span>
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Search Volume</span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                    4.4K
                  </span>
                  <span className="text-[10px] text-slate-400">/mo</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  4,400 exact monthly
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* UI Phase 6 — Rankings Components */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            UI Phase 6 — Rankings Components
          </h2>
          <p className="text-xs text-slate-500">
            Isolated preview of one ranking movement row, one KPI summary tile, one distribution bucket sample, and one drawer metric sample.
          </p>
        </div>

        <div className="space-y-4">
          {/* 1. Ranking Table Row */}
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              1. Single Ranking Movement Row
            </span>
            <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-xs">
                <tbody>
                  <RankingRow
                    item={MOCK_RANKINGS[0]}
                    columns={{
                      keyword: true,
                      current: true,
                      previous: true,
                      change: true,
                      bestPosition: true,
                      rankingUrl: true,
                      cluster: true,
                      intent: false,
                      lastChecked: true,
                      actions: true,
                    }}
                    onRowClick={() => {
                      showToast({
                        title: "Ranking Row Clicked",
                        description: `Inspecting ranking record for ${MOCK_RANKINGS[0].keyword}`,
                        type: "info",
                      });
                    }}
                    onAskManagerWhy={() => {
                      showToast({
                        title: "Ask SEO Manager",
                        description: `Navigating to manager with "${MOCK_RANKINGS[0].keyword}"`,
                        type: "info",
                      });
                    }}
                    onCreateTask={() => {
                      showToast({
                        title: "Task Queued",
                        description: `Task created for "${MOCK_RANKINGS[0].keyword}"`,
                        type: "success",
                      });
                    }}
                  />
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* 2. KPI Summary Tile */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                2. Movement KPI Tile
              </span>
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-3 flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-400 font-medium">Improved</span>
                  <p className="font-mono text-xl font-bold text-emerald-300 mt-0.5">
                    {WEXLEY_RANKING_KPIS.improved}
                  </p>
                </div>
                <span className="text-[10px] text-emerald-400 font-medium px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                  +6.5% movement
                </span>
              </div>
            </div>

            {/* 3. Distribution Bucket Sample */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                3. Distribution Bucket Sample
              </span>
              <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Top 3 Positions</span>
                  <p className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {WEXLEY_RANKING_DISTRIBUTION[0].count} <span className="text-xs text-slate-400 font-normal">keywords</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-amber-500 bg-amber-500/10 border border-amber-500/20">
                  11.3% share
                </span>
              </div>
            </div>

            {/* 4. Drawer Metric Sample */}
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                4. Drawer Metric Sample
              </span>
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Current Position</span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
                    #15
                  </span>
                  <span className="text-xs font-semibold text-rose-500">
                    &darr; 4
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">
                  Previous: #11 &bull; Best: #8
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* SECTION 14: UI PHASE 7 — PRODUCTS PREVIEW */}
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <span>14. UI Phase 7 &mdash; Products Preview</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
              New in Phase 7
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Isolated preview of Product SEO health badges, single table row, issue severity tag, and compact product metric panel.
          </p>
        </div>

        <div className="space-y-4">
          {/* 1. Single Product Table Row */}
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              1. Single Product SEO Audit Row
            </span>
            <div className="rounded-lg border border-slate-200 bg-[#12161f] overflow-x-auto dark:border-[#1e2532]">
              <table className="w-full text-xs">
                <tbody>
                  <ProductRow
                    item={MOCK_PRODUCTS[0]}
                    columns={{
                      product: true,
                      seoHealth: true,
                      mainKeyword: true,
                      position: true,
                      issues: true,
                      category: true,
                      lastAudit: true,
                      searchVolume: true,
                      actions: true,
                    }}
                    onRefreshAudit={() => {
                      showToast({
                        title: "Refresh Audit",
                        description: `Triggered audit check for ${MOCK_PRODUCTS[0].title}`,
                        type: "info",
                      });
                    }}
                    onAskManager={() => {
                      showToast({
                        title: "Ask SEO Manager",
                        description: `Opening manager for ${MOCK_PRODUCTS[0].title}`,
                        type: "info",
                      });
                    }}
                    onCreateTask={() => {
                      showToast({
                        title: "Task Created",
                        description: `Task created for ${MOCK_PRODUCTS[0].title}`,
                        type: "success",
                      });
                    }}
                  />
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {/* 2. SEO Health States */}
            <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 space-y-2">
              <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
                2. SEO Health Badges
              </span>
              <div className="space-y-2">
                <ProductHealth score={88} />
                <ProductHealth score={65} />
                <ProductHealth score={38} />
                <ProductHealth score={null} />
              </div>
            </div>

            {/* 3. Issue Severity Badges */}
            <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 space-y-2">
              <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
                3. Issue Severity Row
              </span>
              <div className="space-y-1.5 text-xs">
                <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 font-semibold flex items-center justify-between">
                  <span>CRITICAL</span>
                  <span className="text-[11px] font-mono">0–49 Health</span>
                </div>
                <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold flex items-center justify-between">
                  <span>HIGH</span>
                  <span className="text-[11px] font-mono">Missing ALT</span>
                </div>
                <div className="p-2 rounded bg-sky-500/10 border border-sky-500/20 text-sky-400 font-semibold flex items-center justify-between">
                  <span>MEDIUM</span>
                  <span className="text-[11px] font-mono">No Inbound Link</span>
                </div>
              </div>
            </div>

            {/* 4. Compact Metric Tile */}
            <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
                4. Compact Metric Tile
              </span>
              <div>
                <span className="text-xs text-[#8e9aa8]">Target Keyword</span>
                <p className="font-semibold text-white truncate text-sm mt-0.5">
                  luxury sofa bangalore
                </p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-bold font-mono text-emerald-400">#15</span>
                  <span className="text-xs text-[#6c798b]">Vol: 70/mo</span>
                </div>
              </div>
              <span className="text-[10px] text-[#6c798b]">Linea Luxury Sofa</span>
            </div>

            {/* 5. Direct Link */}
            <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
                5. Phase 7 Navigation
              </span>
              <p className="text-xs text-[#8e9aa8]">
                Explore full Product SEO monitoring and granular audits.
              </p>
              <div className="space-y-1.5 pt-2">
                <Link
                  href="/products"
                  className="block text-center py-1.5 px-3 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 transition"
                >
                  View /products &rarr;
                </Link>
                <Link
                  href="/products/linea-luxury-sofa"
                  className="block text-center py-1.5 px-3 rounded-lg text-xs font-medium text-[#cbd5e1] hover:text-white bg-[#1a202c] hover:bg-[#222b3b] border border-[#2a364a] transition"
                >
                  View Detail &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 15. UI Phase 8 — Competitors Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#1e2532] pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-white tracking-tight">
              15. UI Phase 8 &mdash; Competitors Preview
            </h2>
            <Badge variant="default" className="text-[10px]">
              New in Phase 8
            </Badge>
          </div>
          <Link
            href="/competitors"
            className="text-xs text-blue-400 hover:text-blue-300 transition"
          >
            Go to Competitors &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. Competitor Row Snippet */}
          <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 space-y-2">
            <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
              1. Competitor Row
            </span>
            <div className="p-2 rounded-lg border border-[#1e2532] bg-[#0c0e14]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-white">Estre</span>
                <span className="font-mono text-[11px] text-amber-400 font-semibold">#4 Rank</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#6c798b] mt-1 font-mono">
                <span>estre.in</span>
                <span>8 Gaps</span>
              </div>
            </div>
            <span className="text-[10px] text-[#6c798b]">Direct Competitor benchmark row</span>
          </div>

          {/* 2. Keyword Gap Row */}
          <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 space-y-2">
            <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
              2. Keyword Gap Row
            </span>
            <div className="p-2 rounded-lg border border-[#1e2532] bg-[#0c0e14] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white truncate max-w-[140px]">
                  luxury sectional sofa
                </span>
                <span className="rounded bg-rose-500/10 px-1.5 py-0.2 text-[10px] font-semibold text-rose-400">
                  High Opp
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#6c798b]">
                <span className="text-amber-400">Estre: #5</span>
                <span className="text-rose-400">Wexley: Unranked</span>
              </div>
            </div>
            <span className="text-[10px] text-[#6c798b]">Deficit comparison item</span>
          </div>

          {/* 3. Evidence Badges */}
          <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 space-y-2">
            <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
              3. Change Evidence Badges
            </span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <ChangeEvidenceBadge evidenceType="confirmed_new" />
              <ChangeEvidenceBadge evidenceType="confirmed_updated" />
              <ChangeEvidenceBadge evidenceType="sitemap_signal" />
              <ChangeEvidenceBadge evidenceType="baseline" />
            </div>
            <span className="text-[10px] text-[#6c798b]">Strict semantic evidence classification</span>
          </div>

          {/* 4. Mandatory Sitemap Disclaimer */}
          <div className="rounded-xl border border-[#1e2532] bg-[#12161f] p-3.5 space-y-2">
            <span className="text-[11px] font-semibold text-[#8e9aa8] uppercase tracking-wider block">
              4. Sitemap Disclaimer
            </span>
            <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-300">
              ℹ Sitemap modification date does not necessarily indicate original launch date.
            </div>
            <div className="pt-1">
              <Link
                href="/competitors/estre"
                className="block text-center py-1.5 px-3 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition"
              >
                View Estre Detail &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 16. UI PHASE 9 — SEO OPPORTUNITIES PREVIEW */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            16. UI Phase 9 — SEO Opportunities Preview
          </h2>
          <p className="text-xs text-slate-500">
            Compact prioritization workspace elements: priority badges, agent source labels, single opportunity row, and recommended action card.
          </p>
        </div>

        {/* Priority Badges & Source Labels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#27272A] bg-[#121214] p-4 space-y-2">
            <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider block">
              Priority Badges
            </span>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <OpportunityPriorityBadge priority="Critical" />
              <OpportunityPriorityBadge priority="High" />
              <OpportunityPriorityBadge priority="Medium" />
              <OpportunityPriorityBadge priority="Low" />
            </div>
            <span className="text-[10px] text-[#71717A]">Subtle semantic badges with priority dots</span>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-[#121214] p-4 space-y-2">
            <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider block">
              Source Specialist Labels
            </span>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#18181B] text-[#D4D4D8] border border-[#27272A]">
                Keyword Intelligence
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#18181B] text-[#D4D4D8] border border-[#27272A]">
                Product SEO
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#18181B] text-[#D4D4D8] border border-[#27272A]">
                Competitor Intelligence
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#18181B] text-[#D4D4D8] border border-[#27272A]">
                Rank Checker
              </span>
            </div>
            <span className="text-[10px] text-[#71717A]">Specialist agents originating intelligence</span>
          </div>
        </div>

        {/* One Opportunity Row Preview */}
        <div className="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
          <div className="p-3 border-b border-[#27272A] flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-white">
              Single Opportunity Table Row
            </span>
            <Link
              href="/opportunities"
              className="text-[11px] text-[#10B981] hover:underline"
            >
              View All 42 Opportunities &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] bg-[#18181B]/60 text-[11px] uppercase tracking-wider text-[#71717A]">
                  <th className="py-2.5 px-4 font-medium">Opportunity</th>
                  <th className="py-2.5 px-3 font-medium">Priority</th>
                  <th className="py-2.5 px-3 font-medium">Type</th>
                  <th className="py-2.5 px-3 font-medium">Affected Entity</th>
                  <th className="py-2.5 px-3 font-medium">Potential</th>
                  <th className="py-2.5 px-3 font-medium">Source</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Updated</th>
                  <th className="py-2.5 px-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]/70">
                <OpportunityRow
                  item={MOCK_OPPORTUNITIES[0]}
                  columns={{
                    opportunity: true,
                    priority: true,
                    type: true,
                    entity: true,
                    potential: true,
                    source: true,
                    status: true,
                    updated: true,
                    actions: true,
                  }}
                  onOpenCreateTask={(item) =>
                    showToast({
                      title: "Task Sheet Triggered",
                      description: `Create task for ${item.title}`,
                      type: "info",
                    })
                  }
                  onAskManager={(item) =>
                    showToast({
                      title: "Ask SEO Manager",
                      description: `Prompting for ${item.title}`,
                      type: "info",
                    })
                  }
                  onStatusChange={(id, status) =>
                    showToast({
                      title: "Status Changed",
                      description: `${id} set to ${status}`,
                      type: "success",
                    })
                  }
                />
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommended Action Block */}
        <OpportunityRecommendation
          recommendation={PRIMARY_OPPORTUNITY_DETAIL.recommendation}
          onCreateTask={() =>
            showToast({
              title: "Create Task",
              description: "Open task creation workflow",
              type: "success",
            })
          }
        />
      </section>

      {/* 17. UI PHASE 10 — TASKS & APPROVALS PREVIEW */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            17. UI Phase 10 — Tasks & Approvals Preview
          </h2>
          <p className="text-xs text-slate-500">
            Work-management and change-governance elements: single task table row, Kanban board card, change comparison diff block, and approval status indicator.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. One Board Task Card Preview */}
          <div className="rounded-xl border border-[#27272A] bg-[#121214] p-4 space-y-2">
            <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider block">
              1. Kanban Board Task Card
            </span>
            <div className="max-w-xs">
              <TaskCard task={MOCK_TASKS[0]} />
            </div>
            <span className="text-[10px] text-[#71717A]">
              Compact Kanban card with priority, entity, assignee, and move menu
            </span>
          </div>

          {/* 2. Approval Status Indicators */}
          <div className="rounded-xl border border-[#27272A] bg-[#121214] p-4 space-y-2">
            <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider block">
              2. Approval Status & Priority Badges
            </span>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Pending
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Approved
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                Rejected
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Edited
              </span>
              <ApprovalPriorityBadge priority="Critical" />
              <ApprovalPriorityBadge priority="High" />
            </div>
            <span className="text-[10px] text-[#71717A]">
              Approved = Permission granted (Pending Implementation, not auto-applied to CMS)
            </span>
          </div>
        </div>

        {/* 3. One Task Table Row */}
        <div className="rounded-xl border border-[#27272A] bg-[#121214] overflow-hidden">
          <div className="p-3 border-b border-[#27272A] flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-white">
              3. Single Task List Row
            </span>
            <Link
              href="/tasks"
              className="text-[11px] text-[#10B981] hover:underline"
            >
              View All 23 Tasks &rarr;
            </Link>
          </div>
          <TasksList
            tasks={[MOCK_TASKS[0]]}
            columns={{
              task: true,
              priority: true,
              status: true,
              assignee: true,
              entity: true,
              source: true,
              dueDate: true,
              updated: true,
              actions: true,
            }}
          />
        </div>

        {/* 4. Approval Comparison Example */}
        <div className="rounded-xl border border-[#27272A] bg-[#121214] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-white">
              4. Current vs Recommended Diff Comparison
            </span>
            <Link
              href="/approvals"
              className="text-[11px] text-[#10B981] hover:underline"
            >
              View Approvals Inbox &rarr;
            </Link>
          </div>
        </div>
      </section>

      <Separator />

      {/* PHASE 11: SEO Reports Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Phase 11: SEO Reports Preview
            </h2>
            <p className="text-xs text-slate-500">
              Clean report library components and executive client-facing summary elements.
            </p>
          </div>
          <Link
            href="/reports"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Open Reports Library</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* One Report Row */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                1. Report Row & Status
              </span>
              <Badge variant="success" className="text-[10px]">
                {MOCK_REPORTS[0].status}
              </Badge>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {MOCK_REPORTS[0].title}
                </p>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {formatReportPeriod(MOCK_REPORTS[0].periodStart, MOCK_REPORTS[0].periodEnd)}
                </p>
              </div>
              <Link href={`/reports/${MOCK_REPORTS[0].id}`}>
                <Button variant="outline" size="sm" className="h-7 text-xs">
                  View Report
                </Button>
              </Link>
            </div>
          </div>

          {/* One Recommended Action */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              2. Report Recommended Action
            </span>
            <div className="flex items-start gap-2.5 pt-1">
              <Badge variant="danger" className="text-[10px] shrink-0 mt-0.5">
                {SEPTEMBER_REPORT_DETAIL.recommendations[0].priority}
              </Badge>
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {SEPTEMBER_REPORT_DETAIL.recommendations[0].title}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Why: {SEPTEMBER_REPORT_DETAIL.recommendations[0].reason}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* One Executive Metric Strip */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            3. Executive Metric Strip
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-2.5">
              <p className="text-[10px] uppercase text-slate-400 font-medium">Organic Clicks</p>
              <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {SEPTEMBER_REPORT_DETAIL.kpis.organicClicks.value}
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">{SEPTEMBER_REPORT_DETAIL.kpis.organicClicks.change}</p>
            </div>
            <div className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-2.5">
              <p className="text-[10px] uppercase text-slate-400 font-medium">Impressions</p>
              <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {SEPTEMBER_REPORT_DETAIL.kpis.impressions.value}
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">{SEPTEMBER_REPORT_DETAIL.kpis.impressions.change}</p>
            </div>
            <div className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-2.5">
              <p className="text-[10px] uppercase text-slate-400 font-medium">Avg. Position</p>
              <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                #{SEPTEMBER_REPORT_DETAIL.kpis.avgPosition.value}
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">{SEPTEMBER_REPORT_DETAIL.kpis.avgPosition.change}</p>
            </div>
            <div className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-2.5">
              <p className="text-[10px] uppercase text-slate-400 font-medium">Conversions</p>
              <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {SEPTEMBER_REPORT_DETAIL.kpis.conversions.value}
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">{SEPTEMBER_REPORT_DETAIL.kpis.conversions.change}</p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Interactive Dialog / Modal Instance */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent title="Track New Keyword Target">
          <DialogHeader>
            <DialogTitle>Track New Keyword Target</DialogTitle>
            <DialogDescription>
              Add a search term to begin continuous SERP monitoring and competitor overlap tracking.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Keyword Term
              </label>
              <Input
                placeholder="e.g. solid oak coffee table"
                className="mt-1"
                defaultValue="handcrafted dining chairs"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Client Assignment
              </label>
              <Select defaultValue="wexley" className="mt-1">
                <option value="wexley">Wexley (wexley.in)</option>
                <option value="ravencraft">Ravencraft</option>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setIsDialogOpen(false);
                showToast({
                  title: "Keyword Added",
                  description: "Added to Wexley keyword monitoring queue.",
                  type: "success",
                });
              }}
            >
              Track Keyword
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Interactive Drawer / Sheet Instance */}
      <Drawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Keyword Detail Inspector"
        description="Comprehensive SERP breakdown for 'custom sofa bangalore'."
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">
              Current Rank
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
                #8
              </span>
              <span className="text-emerald-600 font-semibold">+6 positions up</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Target Product URL
            </span>
            <div className="rounded border border-slate-200 p-2 font-mono text-[11px] text-slate-600 break-all dark:border-slate-800 dark:text-slate-400">
              https://wexley.in/collections/sofas/linea-luxury-sofa
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Top 3 SERP Competitors
            </span>
            <ul className="divide-y divide-slate-100 rounded border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              <li className="flex justify-between p-2">
                <span>1. Estre Designs</span>
                <span className="font-mono text-slate-400">estre.in</span>
              </li>
              <li className="flex justify-between p-2">
                <span>2. Urban Ladder</span>
                <span className="font-mono text-slate-400">urbanladder.com</span>
              </li>
              <li className="flex justify-between p-2">
                <span>3. Pepperfry Studio</span>
                <span className="font-mono text-slate-400">pepperfry.com</span>
              </li>
            </ul>
          </div>

          <Button
            variant="primary"
            className="w-full mt-4"
            size="sm"
            onClick={() => {
              setIsDrawerOpen(false);
              showToast({
                title: "Inspection Closed",
                type: "info",
              });
            }}
          >
            Done
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
