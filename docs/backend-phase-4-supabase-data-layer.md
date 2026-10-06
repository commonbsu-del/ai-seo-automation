# Backend Phase 4 — Supabase Frontend Data Layer

**Status**: ✅ COMPLETE  
**Live Supabase Project Ref**: `zzjnbdxexcmsdgfvnxni`  
**Live URL**: `https://zzjnbdxexcmsdgfvnxni.supabase.co`  
**UI Status**: Frozen & Preserved (Zero visual redesign)  
**Workflow Engine Status**: n8n DISCONNECTED (Read-only data layer, zero webhooks called)

---

## 1. Architecture Overview

Backend Phase 4 replaces mock page reads with real, stored, client-scoped Supabase data across all 10 core application pages. Every page read flows through server-side authenticated data access functions that enforce tenant isolation via Row Level Security (RLS) and explicit relational `client_id` constraints.

```
┌────────────────────────────────────────────────────────┐
│                   Next.js App Router                   │
│          Server Components & Suspense Boundaries       │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
              getCurrentClient() (Phase 3)
         Validated Active Client from Context Cookie
                            │
                            ▼
           Server Data Layer (src/lib/data/*)
   getClientKeywords(), getClientRankings(), getDashboardData()...
                            │
                            ▼
           Authenticated Supabase Server Client
             (Cookie Auth / SSR Token Exchange)
                            │
                            ▼
             PostgreSQL Live Database (RLS)
         Policy: auth_private.has_client_access(client_id)
                            │
                            ▼
              Normalized View-Model Adapters
                            │
                            ▼
          Existing Frozen Approved UI Components
           (Populated Data OR Real Empty States)
```

---

## 2. Page → Supabase Table Mapping & Authoritative Source Decisions

| Page | Authoritative Table(s) | Legacy / Duplicate Tables Evaluated | Reason for Decision |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `gsc_monthly_comparisons` (568 rows)<br>`page_analytics` (113 rows)<br>`rankings`<br>`products`<br>`seo_tasks` | Hardcoded mock stats | Parallel aggregate queries across live tables; computes real clicks, impressions, users, avg position, and product totals. |
| **Keywords** | `public.keywords` (1,385 rows)<br>`keyword_metrics` (2,244 rows) | `seo_keyword_metrics` (27 rows)<br>`seo_keyword_ideas` (0 rows) | `keywords` contains the active tracked keyword catalog for tenants; `seo_keyword_metrics` was a small test set. |
| **Rankings** | `public.rankings` (2,580 rows)<br>`keywords` | `seo_rankings` (17 rows) | `rankings` contains the full production SERP monitoring snapshots. Position 1 is best; null represents Not Ranking. |
| **Products** | `public.products` (226 rows) | N/A | Primary e-commerce product catalog with SEO titles, descriptions, and handles. |
| **Competitors** | `public.seo_competitors` (28 rows)<br>`seo_competitor_urls` (842 rows) | `competitors` (2 rows) | `seo_competitors` contains the active competitor domains, status, and URL monitoring links. |
| **Opportunities** | `public.seo_findings` (61 rows) | `seo_keyword_opportunities` (0 rows) | `seo_findings` represents holistic SEO findings across technical, content, keyword, and product domains. |
| **Tasks** | `public.seo_tasks` (4 rows)<br>`seo_task_history` (18 rows) | N/A | Authoritative workspace tasks table with priorities, statuses, and assignees. |
| **Approvals** | `public.seo_approvals` (3 rows)<br>`seo_approval_history` (8 rows) | N/A | Authoritative SEO change recommendations with diffs and statuses. |
| **Reports** | `public.seo_reports` (5 rows) | N/A | Authoritative report library records with type, period, status, and summaries. |
| **Integrations** | `public.client_integrations` (8 rows) | N/A | Real OAuth and service provider connections; sensitive credentials stripped. |

---

## 3. Server Data Layer Files Created

The shared data access layer is located in `src/lib/data/`:

1. **`shared.ts`**: Common pagination (`normalizePagination`, `buildPaginationMeta`), display date formatting (`formatDisplayDate`), metric number formatting (`formatMetricNumber`), and shared TypeScript interfaces (`QueryResult<T>`, `PaginationParams`).
2. **`dashboard.ts`**: `getDashboardData(clientId, clientName)` — Parallel aggregate query fetching GSC, Analytics, Rankings, Products, Competitors, and Tasks.
3. **`keywords.ts`**: `getClientKeywords(clientId, options)` — Client-scoped keywords with search, intent filter, category filter, sorting, and pagination.
4. **`rankings.ts`**: `getClientRankings(clientId, options)` — Client-scoped SERP positions joined with keywords; computes dynamic distribution buckets (Top 3, 4–10, 11–20, 21–50, 51–100, Not Ranking).
5. **`products.ts`**: `getClientProducts(clientId, options)` and `getClientProductDetail(clientId, idOrHandle)` — Catalog listing and product detail.
6. **`competitors.ts`**: `getClientCompetitors(clientId, options)` — Domain intelligence and competitor monitoring.
7. **`opportunities.ts`**: `getClientOpportunities(clientId, options)` — SEO opportunity pipeline mapped from `seo_findings`.
8. **`tasks.ts`**: `getClientTasks(clientId, options)` — Client action items with priority and status filtering.
9. **`approvals.ts`**: `getClientApprovals(clientId, options)` — Change recommendations with diffs and review metadata.
10. **`reports.ts`**: `getClientReports(clientId, options)` — Generated executive SEO reports.
11. **`integrations.ts`**: `getClientIntegrations(clientId)` — Safe provider statuses with all credentials (`credential_reference`, `tokens`) strictly omitted.

---

## 4. Query Security, Client Scoping & Row Level Security (RLS)

### Strict Relational Scoping
Every query in `src/lib/data/*` includes `.eq("client_id", clientId)` as an explicit relational constraint.

### RLS Policies
Migration `20261006060000_phase4_frontend_data_rls.sql` ensured:
1. `GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;`
2. Row Level Security enabled on all 19 SEO tables.
3. Client access policy applied:
   ```sql
   CREATE POLICY "client_scoped_select_policy"
   ON public.<table>
   FOR SELECT
   TO authenticated
   USING (auth_private.has_client_access(client_id));
   ```

### Cross-Client Security Test Results
- **Admin Persona (`akhil@brandsure.in`)**: Granted access to both Wexley and Ravencraft workspaces.
- **Wexley-Only Persona (`seo-test@brandsure.in`)**: Attempting direct `SELECT` against Ravencraft rows on `keywords`, `products`, `seo_competitors`, `seo_tasks`, or `seo_reports` returned **0 rows**. Cross-client access is completely blocked at the PostgreSQL kernel level.

---

## 5. Pagination, Search, Filtering, and Sorting

- **Pagination**: All listing queries accept `page` and `pageSize`, clamping page size to a safe range (1–100, default 25). Database slicing uses `.range(offset, offset + limit - 1)`. Total counts are computed with PostgREST `{ count: "exact" }`.
- **Search**: Case-insensitive substring matching (`ilike`) on allowlisted columns (e.g. `keyword`, `title`, `competitor_name`, `domain`).
- **Filters**: Exact or pattern filters matching existing UI dropdowns and KPI summary strips (e.g. `intent`, `category`, `status`, `tier`).
- **Sorting**: Allowlisted column maps prevent SQL injection or invalid column errors. Unknown sorts fall back safely to deterministic secondary columns (`created_at`, `id`).

---

## 6. Empty States & Partial Data Handling

- Real empty states are rendered natively by existing components when `data.length === 0`.
- Ravencraft has 0 rankings, 0 tasks, 0 approvals — all 3 pages display their approved zero-data empty states without UI glitches or console errors.
- Partial fields (`null` CPC, missing position, unassigned tasks) are gracefully formatted as `—`, `Not Available`, or `Not Audited`.

---

## 7. Mock Read Dependencies Removed & Remaining Actions

### Mock Read Status
- **All 10 core pages now read real stored Supabase data by default.** Mock fixtures in `src/data/mock-*.ts` remain solely for unit tests, offline fallbacks, and the `/ui-preview` route.

### Remaining Unconnected Actions (n8n Phase)
The following workflow actions remain safely disconnected with client-side toasts or disabled dialogs:
- **Keywords**: "Research Keywords" (`SEO-10` workflow)
- **Rankings**: "Refresh Rankings" (`SEO-11` workflow)
- **Products**: "Run Audit" (`SEO-12` workflow)
- **Competitors**: "Refresh Analysis" / "Add Competitor" (`SEO-13` workflow)
- **Reports**: "Generate Report" (`SEO-14` workflow)
- **Integrations**: "Sync All" / "Reconnect" (OAuth / webhook sync)

---

## 8. Verification Results

Live verification suite `scripts/verify-phase4-data-layer.mjs` executed:
- **35 / 35 assertions passed (100%)**
- Authenticated read verified for all 10 pages
- Tenant boundary isolation verified (0 ID overlap)
- Cross-client unauthorized read blocked (0 rows returned)
- Zero secret key leaks in frontend components
