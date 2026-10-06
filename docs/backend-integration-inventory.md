# BrandSure SEO — Backend Integration Inventory & Architecture Blueprint

**Phase**: Backend Phase 4 — Supabase Frontend Data Layer  
**Status**: Phase 4 Complete (Auth, Client Access, Active Context, and Frontend Data Layer REAL; n8n Disconnected)  
**Frontend State**: Frozen at Commit `1cddc40` (`UI COMPLETE - Phase 1 to Phase 12`)  
**Security Posture**: Zero Browser Secrets Exposed; Server-Validated Sessions & Multi-Tenant RLS  

---

## 1. Executive Summary & Architectural Overview

The entire 12-phase frontend for BrandSure SEO is complete and approved. Backend Phase 4 establishes the end-to-end server-validated **Supabase Frontend Data Layer**, connecting real client-scoped Supabase data across all 10 core pages. All reads are real and client-scoped via Row Level Security. All n8n workflow actions remain disconnected.

| Subsystem / Page | Read State | Action State | Data Source / Implementation |
| :--- | :--- | :--- | :--- |
| **Authentication** | **REAL** | **REAL** | Supabase Auth (`signInWithPassword`, `signInWithOAuth` Google PKCE, `/auth/callback`) |
| **Session Refresh** | **REAL** | **REAL** | Next.js 16 `src/proxy.ts` cookie-based SSR refresh + `supabase.auth.getClaims()` |
| **Client Access** | **REAL** | **REAL** | `client_members` + `clients` tables with non-recursive RLS and foreign key profiles |
| **Active Client Context** | **REAL** | **REAL** | `getCurrentClient()`, `getActiveClientContext()`, server-revalidated preference cookie |
| **Client Selector** | **REAL** | **REAL** | Dynamically loads authorized client workspaces, updates context, prevents stale data |
| **Dashboard** | **REAL** | **MOCK / NOT CONNECTED** | Aggregates `gsc_monthly_comparisons`, `page_analytics`, `rankings`, `products`, `seo_tasks` |
| **Keywords** | **REAL** | **MOCK / NOT CONNECTED** | `public.keywords`, `keyword_metrics`; Research Keywords action disconnected |
| **Rankings** | **REAL** | **MOCK / NOT CONNECTED** | `public.rankings` (2,580 rows), dynamic distribution calculation; Refresh action disconnected |
| **Products** | **REAL** | **MOCK / NOT CONNECTED** | `public.products` (226 rows), `getClientProductDetail`; Run Audit action disconnected |
| **Competitors** | **REAL** | **MOCK / NOT CONNECTED** | `public.seo_competitors` (28 rows), `seo_competitor_urls`; Refresh Analysis disconnected |
| **Opportunities** | **REAL** | **MOCK / NOT CONNECTED** | `public.seo_findings` (61 rows); Convert to Task action disconnected |
| **Tasks** | **REAL** | **MOCK / NOT CONNECTED** | `public.seo_tasks` (4 rows, 18 history items); Automation disconnected |
| **Approvals** | **REAL** | **MOCK / NOT CONNECTED** | `public.seo_approvals` (3 rows, 8 history items); Implement action disconnected |
| **Reports** | **REAL** | **MOCK / NOT CONNECTED** | `public.seo_reports` (5 rows); Generate Report action disconnected |
| **Integrations** | **REAL** | **MOCK / NOT CONNECTED** | `public.client_integrations` (8 rows, credentials omitted); Reconnect action disconnected |
| **n8n Workflows** | **DISCONNECTED** | **DISCONNECTED** | Zero workflows connected in Phase 4; read-only data layer |

```
┌────────────────────────────────────────────────────────────────────────┐
│                        BrandSure SEO Frontend                          │
│        (React 19 / Next.js 16 App Router - Frozen Approved UI)         │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │                                       │
                 ▼                                       ▼
     [ Authenticated Read / CRUD ]            [ Workflow Trigger Action ]
                 │                                       │
                 ▼                                       ▼
    Next.js Server Data Layer               Next.js Route Handler / API
    (Server Components / Server Actions)    (Auth & Client Context Guard)
                 │                                       │
                 ▼                                       ▼
        Supabase Database                    n8n Server Gateway
       (RLS Multi-Tenant)                   (N8N_UI_GATEWAY_URL)
                 │                                       │
                 │                                       ▼
                 │                          Specialist SEO Workflow Engine
                 │                          (SEO-00, SEO-10..14 Workers)
                 │                                       │
                 └───────────────◄───────────────────────┘
                     (Persists Results / Emits Events)
```

---

## 2. Core Architecture Model

Every data exchange in BrandSure SEO conforms to one of three architectural patterns:

### Pattern A: Standard Data Read (Direct Read)
* **Flow**: `Frontend Component` ➔ `Next.js Server Component / Client Hook` ➔ `Supabase Client` ➔ `PostgreSQL (RLS Policy by client_id)`
* **Latency**: < 100ms
* **Security**: Client scope enforced via user session and Supabase Row-Level Security (`auth.uid()` mapped to workspace `client_users`).

### Pattern B: Simple Mutation (CRUD)
* **Flow**: `Frontend Form/Action` ➔ `Next.js Server Action / API Route` ➔ `Input Validation (Zod)` ➔ `Supabase Mutation` ➔ `Cache Revalidation`
* **Use Cases**: Updating settings, editing task status, assigning team members, adding internal notes.

### Pattern C: Autonomous Agentic Automation (Workflow Trigger)
* **Flow**: `Frontend Action` ➔ `Next.js Route Handler (/api/workflows/...)` ➔ `Verify Session & Permissions` ➔ `Server Gateway Payload` ➔ `n8n Webhook Gateway` ➔ `Specialist SEO Worker Pipeline (DataForSEO / Gemini / Headless Crawlers)` ➔ `Persist Output in Supabase` ➔ `Frontend Realtime Event / Toast Update`
* **Security Constraint**: **Zero direct browser calls to n8n.** The browser never receives n8n gateway tokens or endpoints.

---

## 3. Mock Data Inventory

Below is the complete inventory of all 13 mock data stores currently powering the frontend, the pages using them, and their planned real backend targets:

| Data File | Primary Data Exported | Components & Pages Using It | Future Real Data Source | Target Workflow / Pipeline |
| :--- | :--- | :--- | :--- | :--- |
| `src/data/mock-dashboard.ts` | KPI summaries, CTR/impressions series, product health, competitor movement, urgent tasks | `/dashboard`, `performance-chart.tsx`, `product-seo-panel.tsx`, `ranking-health-panel.tsx`, `tasks-panel.tsx` | Supabase aggregate views & daily rollups | Scheduled daily rollups |
| `src/data/mock-manager.ts` | Conversation messages, recommendations, checklists, insight attachments | `/manager`, `manager-thread.tsx`, `composer.tsx`, `checklist.tsx` | Supabase `seo_conversations`, `seo_messages` | `SEO-00` SEO Manager Intelligence |
| `src/data/mock-keywords.ts` | Tracked keywords, search volumes, intents, clusters, SERP features, history | `/keywords`, `keywords-table.tsx`, `keywords-kpis.tsx`, `keyword-research-sheet.tsx`, `keyword-ranking-chart.tsx` | Supabase `tracked_keywords`, `keyword_metrics` | `SEO-10` Keyword Intelligence |
| `src/data/mock-rankings.ts` | Keyword positions, position distribution, URL ranks, winners/losers, historical chart | `/rankings`, `rankings-table.tsx`, `ranking-distribution.tsx`, `ranking-history-chart.tsx`, `refresh-rankings-dialog.tsx` | Supabase `keyword_rankings_daily` | `SEO-11` Rank Checker |
| `src/data/mock-products.ts` | Product catalog, health scores, issues, ALT tags, canonicals, schema audits | `/products`, `/products/[id]`, `products-table.tsx`, `product-audit-sheet.tsx`, `product-issues-tab.tsx` | Supabase `products`, `product_audits` | `SEO-12` Product SEO Catalog Worker |
| `src/data/mock-competitors.ts` | Tracked competitors, domain metrics, keyword gaps, content changes, sitemap logs | `/competitors`, `/competitors/[id]`, `competitors-table.tsx`, `estre-keyword-gaps-tab.tsx`, `add-competitor-sheet.tsx` | Supabase `competitors`, `competitor_metrics`, `competitor_sitemaps` | `SEO-13` Competitor Intelligence |
| `src/data/mock-opportunities.ts` | Actionable recommendations, impact scores, difficulty, entity relationships | `/opportunities`, `/opportunities/[id]`, `opportunities-table.tsx`, `opportunity-create-task-sheet.tsx` | Supabase `seo_opportunities` | Automated pipeline findings |
| `src/data/mock-tasks.ts` | SEO action items, Kanban board items, assignees, priorities, evidence, notes | `/tasks`, `/tasks/[id]`, `tasks-board.tsx`, `tasks-list.tsx`, `new-task-sheet.tsx`, `task-side-panel.tsx` | Supabase `workspace_tasks`, `task_notes` | CRUD / User Action |
| `src/data/mock-approvals.ts` | Pending diffs, before/after states, rationale, metrics, status (Pending/Approved/Rejected) | `/approvals`, `/approvals/[id]`, `approvals-table.tsx`, `approval-review-workspace.tsx` | Supabase `seo_approvals` | Approval Workflow (human-in-the-loop) |
| `src/data/mock-reports.ts` | Report archives, period summaries, PDF generation states, executive insights | `/reports`, `/reports/[id]`, `reports-list.tsx`, `report-viewer.tsx`, `generate-report-dialog.tsx` | Supabase `reports`, Storage buckets for PDFs | `SEO-14` Reporting Engine |
| `src/data/mock-integrations.ts` | GSC, GA4, Shopify connection parameters, platform services (DataForSEO, Gemini) | `/integrations`, `integration-card.tsx`, `manage-integration-sheet.tsx`, `sync-all-dialog.tsx`, `platform-services.tsx` | Supabase `client_integrations`, encrypted metadata | OAuth Connectors & Integration Sync |
| `src/data/mock-settings.ts` | General settings, market, locations chips, categories chips, notification matrix | `/settings`, `general-settings.tsx`, `seo-settings.tsx`, `notification-settings.tsx`, `client-settings.tsx` | Supabase `workspace_settings`, `notification_preferences` | CRUD / Workspace config |
| `src/data/mock-clients.ts` | Multi-tenant workspaces (Wexley, Ravencraft), roles, members, access permissions | Global layout, `client-selector.tsx`, `/clients`, `/clients/new`, `invite-user-dialog.tsx` | Supabase `clients`, `client_users`, `user_roles` | Supabase Auth & Multi-Tenant RLS |

---

## 4. Frontend UI Actions & Destination Mapping

Every button, trigger, and form action across the 12 primary pages is mapped below with its future backend destination and classification:

| Page | UI Action | Current Frontend Behavior | Future Backend Destination | Connection Type |
| :--- | :--- | :--- | :--- | :--- |
| **Login** | Email / Password Sign In | Simulates auth delay and redirects | Supabase Auth (`signInWithPassword`) | `AUTH` |
| **Login** | Google OAuth SSO | Simulates Google auth redirect | Supabase Auth (`signInWithOAuth`) | `AUTH` |
| **Login** | Forgot Password | Shows mock dispatched alert | Supabase Auth (`resetPasswordForEmail`) | `AUTH` |
| **Global Shell** | Client Selector Dropdown | Updates URL search param `?client=` | Supabase active workspace context session | `AUTH` / `READ` |
| **Global Shell** | User Sign Out | Redirects to `/login` | Supabase Auth (`signOut`) | `AUTH` |
| **Dashboard** | Refresh Performance | Local state re-render | Next.js Server Action / cached revalidation | `READ` |
| **Dashboard** | Quick Actions (Create Task) | Opens task creation drawer | Supabase `workspace_tasks` insert | `CRUD` |
| **SEO Manager** | Send User Query | Appends mock assistant reply | Next.js `/api/seo/manager` ➔ `SEO-00` Engine | `WORKFLOW` |
| **SEO Manager** | Retry Question | Retriggers last query | Next.js `/api/seo/manager` ➔ `SEO-00` Engine | `WORKFLOW` |
| **SEO Manager** | Create Task from Suggestion | Pre-fills task drawer | Supabase `workspace_tasks` insert | `CRUD` |
| **Keywords** | Keyword Research Sheet Search | Returns mock cluster table | Next.js `/api/seo/keywords/research` ➔ `SEO-10` | `WORKFLOW` |
| **Keywords** | Add to Tracked Keywords | Local state array append | Supabase `tracked_keywords` insert | `CRUD` |
| **Keywords** | Ask SEO Manager About Keyword | Redirects to `/manager` with prompt | Contextual URL parameter / initial message | `WORKFLOW` |
| **Keywords** | Filter / Search / Pagination | Local array filter/slice | Supabase SQL query with `limit`/`offset` | `READ` |
| **Rankings** | Refresh Rankings Dialog | Simulates progress steps | Next.js `/api/seo/rankings/refresh` ➔ `SEO-11` | `WORKFLOW` |
| **Rankings** | Ask Manager Why Rank Dropped | Redirects to `/manager` with prompt | Contextual URL parameter to `/manager` | `WORKFLOW` |
| **Rankings** | Date Range Filter | Updates chart date window | Supabase time-series date filter query | `READ` |
| **Products** | Run Product Audit Modal | Simulates catalog crawl steps | Next.js `/api/seo/products/audit` ➔ `SEO-12` | `WORKFLOW` |
| **Products** | Refresh Single Product Audit | Local item score update | Next.js `/api/seo/products/audit-one` ➔ `SEO-12` | `WORKFLOW` |
| **Products** | Resolve / Dismiss Issue | Local state toggle | Supabase `product_issues` status update | `CRUD` |
| **Competitors** | Add Competitor Sheet | Adds domain to mock array | Supabase `competitors` insert + crawl job | `CRUD` / `WORKFLOW` |
| **Competitors** | Refresh Competitor Analysis | Simulates sitemap check | Next.js `/api/seo/competitors/refresh` ➔ `SEO-13` | `WORKFLOW` |
| **Competitors** | Export Keyword Gaps | Client CSV download | Supabase export query / client blob | `READ` |
| **Opportunities**| Create Task from Opportunity | Opens task sheet with pre-fill | Supabase `workspace_tasks` insert | `CRUD` |
| **Opportunities**| Mark as Reviewed / Dismiss | Local state update | Supabase `seo_opportunities` status update | `CRUD` |
| **Tasks** | Create New Task Sheet | Appends to task array | Supabase `workspace_tasks` insert | `CRUD` |
| **Tasks** | Drag & Drop Kanban Status | Updates card status column | Supabase `workspace_tasks` update | `CRUD` |
| **Tasks** | Reassign / Edit Due Date | Local state update | Supabase `workspace_tasks` update | `CRUD` |
| **Tasks** | Add Internal Task Note | Appends note to thread | Supabase `task_notes` insert | `CRUD` |
| **Approvals** | Approve Recommendation | Marks status Approved | Supabase `seo_approvals` update (`Approved`) | `CRUD` |
| **Approvals** | Edit Recommendation Value | Saves edited text & approves | Supabase `seo_approvals` update with edits | `CRUD` |
| **Approvals** | Reject Recommendation Modal | Marks status Rejected | Supabase `seo_approvals` update (`Rejected`) | `CRUD` |
| **Reports** | Generate Report Dialog | Simulates compilation timer | Next.js `/api/seo/reports/generate` ➔ `SEO-14` | `WORKFLOW` |
| **Reports** | Download PDF Button | Simulates file download | Supabase Storage signed URL download | `READ` |
| **Reports** | View Interactive Report | Navigates to `/reports/[id]` | Supabase report data read | `READ` |
| **Integrations** | Single Sync Button (GSC/GA/Shopify)| Simulates spinner & "Just now" | Next.js `/api/integrations/[id]/sync` | `INTEGRATION` |
| **Integrations** | Sync All Dialog | Progressive multi-step modal | Next.js orchestration endpoint | `INTEGRATION` |
| **Integrations** | Change Property Sheet | Updates property string | Supabase `client_integrations` update | `INTEGRATION` |
| **Integrations** | Reconnect / Disconnect | Updates status | Supabase `client_integrations` update | `INTEGRATION` |
| **Integrations** | View Platform Service Health | Opens telemetry modal | Next.js `/api/platform/health` | `READ` |
| **Settings** | Save Changes (Sticky Bar) | Persists draft to mock store | Supabase `workspace_settings` update | `CRUD` |
| **Settings** | Add / Remove Location Chips | Local array update | Supabase `workspace_settings` update | `CRUD` |
| **Settings** | Add / Remove Category Chips | Local array update | Supabase `workspace_settings` update | `CRUD` |
| **Settings** | Toggle Alert Matrix | Local checkbox update | Supabase `notification_preferences` update | `CRUD` |
| **Settings** | Invite User Modal | Adds member to user table | Supabase Auth invite API (`inviteUserByEmail`) | `AUTH` / `CRUD` |
| **Settings** | Change Role / Remove User | Updates table row | Supabase `client_users` update / delete | `CRUD` |
| **Settings** | Deactivate Client Modal | Changes status to Deactivated | Supabase `clients` status update | `CRUD` |

---

## 5. Classification Summary

* **READ** (14 operations): Pure query fetching for tables, cards, charts, and drawers.
* **CRUD** (16 operations): Direct authenticated database mutations (tasks, approvals, settings, user assignments).
* **WORKFLOW** (9 operations): Asynchronous long-running automations executing via server gateway to n8n (`SEO-00` to `SEO-14`).
* **AUTH** (5 operations): User sign-in, OAuth providers, session tokens, invitations, and active client context.
* **INTEGRATION** (5 operations): OAuth handshakes, property selectors, catalog syncs, and telemetry.

---

## 6. Workflow Action Registry

| Action Name | Target Specialist Workflow | Primary Trigger | Estimated Execution Time |
| :--- | :--- | :--- | :--- |
| `manager_message` | **SEO-00 SEO Manager** | User prompt in `/manager` | 3s – 8s (Interactive streaming) |
| `research_keywords` | **SEO-10 Keyword Intelligence** | "Research" button in `/keywords` | 10s – 30s (Async Job) |
| `refresh_rankings` | **SEO-11 Rank Checker** | "Refresh Rankings" in `/rankings` | 15s – 45s (Async Job) |
| `audit_product` | **SEO-12 Product SEO** | "Audit" button in `/products/[id]` | 5s – 12s |
| `audit_products` | **SEO-12 Product SEO** | "Run Product Audit" bulk trigger | 30s – 120s (Background Job) |
| `refresh_competitor` | **SEO-13 Competitor Intel** | "Refresh Analysis" in `/competitors` | 20s – 60s (Async Job) |
| `generate_report` | **SEO-14 Reporting Engine** | "Generate Report" in `/reports` | 15s – 45s (Async Job) |

---

## 7. Long-Running Operations & Job Status Model

Automations that exceed typical HTTP timeout limits (e.g. bulk catalog crawls, keyword cluster generation) will leverage the standard job state model:

```typescript
type RequestStatus =
  | "idle"       // No active execution
  | "loading"    // Standard transient request
  | "queued"     // Dispatched to n8n message queue
  | "running"    // Actively being executed by worker agent
  | "partial"    // Partial results available (e.g. streaming)
  | "completed"  // Finished successfully, outputs committed in DB
  | "failed";    // Worker aborted, error message logged
```

---

## 8. Page Data Dependencies & Migration Roadmap

### 1. Dashboard (`/dashboard`)
* **Current**: `src/data/mock-dashboard.ts` (`MOCK_DASHBOARD_DATA`)
* **Future**: Single aggregate query returning KPIs, performance series, and health percentages.
* **Client Scoped**: Yes (`where client_id = active_client`).

### 2. SEO Manager (`/manager`)
* **Current**: `src/data/mock-manager.ts` (`INITIAL_MANAGER_THREAD`)
* **Future**: `supabase.from('seo_messages').select('*').eq('conversation_id', id)`.
* **Action**: Dispatches to `SEO-00` gateway with message history and client business context.

### 3. Keywords (`/keywords`)
* **Current**: `src/data/mock-keywords.ts` (`WEXLEY_KEYWORDS`, `RAVENCRAFT_KEYWORDS`)
* **Future**: `tracked_keywords` table with pagination, sorting, and cluster tags.
* **Action**: Dispatches to `SEO-10` for new cluster generation.

### 4. Rankings (`/rankings`)
* **Current**: `src/data/mock-rankings.ts` (`WEXLEY_RANKINGS`, `WEXLEY_RANKING_HISTORY`)
* **Future**: `keyword_rankings_daily` joined with `tracked_keywords`.
* **Action**: Dispatches to `SEO-11` for on-demand DataForSEO SERP scraping.

### 5. Products (`/products`, `/products/[id]`)
* **Current**: `src/data/mock-products.ts` (`MOCK_PRODUCTS`)
* **Future**: `products` table populated from Shopify sync + `product_audits`.
* **Action**: Dispatches to `SEO-12` for canonical/ALT/schema analysis.

### 6. Competitors (`/competitors`, `/competitors/[id]`)
* **Current**: `src/data/mock-competitors.ts` (`MOCK_COMPETITORS`, `ESTRE_KEYWORD_GAPS`)
* **Future**: `competitors` table + `competitor_metrics`.
* **Action**: Dispatches to `SEO-13` for sitemap monitoring and keyword gap scans.

### 7. Opportunities (`/opportunities`, `/opportunities/[id]`)
* **Current**: `src/data/mock-opportunities.ts` (`MOCK_OPPORTUNITIES`)
* **Future**: `seo_opportunities` table generated by automated audit pipelines.
* **Action**: Converts directly to `workspace_tasks` row.

### 8. Tasks (`/tasks`, `/tasks/[id]`)
* **Current**: `src/data/mock-tasks.ts` (`MOCK_TASKS`)
* **Future**: `workspace_tasks` table supporting Kanban status column updates and note threads.
* **Action**: Full CRUD mutations via Next.js server actions.

### 9. Approvals (`/approvals`, `/approvals/[id]`)
* **Current**: `src/data/mock-approvals.ts` (`MOCK_APPROVALS`)
* **Future**: `seo_approvals` table with before/after payloads.
* **Important UX Rule**: "Approval does NOT mean immediate live implementation." Approving marks the record approved and schedules safe deployment.

### 10. Reports (`/reports`, `/reports/[id]`)
* **Current**: `src/data/mock-reports.ts` (`MOCK_REPORTS`, `SAMPLE_REPORT_DETAIL`)
* **Future**: `reports` metadata table + PDF assets in Supabase Storage.
* **Action**: Dispatches to `SEO-14` for PDF rendering.

### 11. Integrations (`/integrations`)
* **Current**: `src/data/mock-integrations.ts` (`MOCK_CLIENT_DATA_SOURCES`)
* **Future**: `client_integrations` table with encrypted credentials.
* **Action**: Server-side sync triggers and OAuth callback endpoints.

### 12. Settings (`/settings`)
* **Current**: `src/data/mock-settings.ts` (`MOCK_SETTINGS_STORE`)
* **Future**: `workspace_settings` table + `notification_preferences` table.
* **Action**: Direct validated updates via Server Action.

---

## 9. Security & Secret Exposure Audit

A comprehensive codebase audit was performed:
* **Hardcoded API Keys**: None found (`0 matches`).
* **Hardcoded OAuth Tokens**: None found (`0 matches`).
* **Service Role Keys**: None found (`0 matches`).
* **Webhook Secrets**: None found (`0 matches`).
* **Environment Files**: `.env.local` is strictly ignored by `.gitignore`. `.env.example` contains only placeholder variables with zero secrets.
* **Development Controls Audit**: Removed lingering preview bar from `src/app/(app)/clients/[id]/integrations/page.tsx` so production renders the clean approved UI exclusively.

---

## 10. Recommended Next Phase: Backend Phase 2

**Target**: **Supabase Auth & Multi-Tenant Workspace Integration**
1. Install `@supabase/supabase-js` and `@supabase/ssr`.
2. Configure browser-safe client in `src/lib/supabase/client.ts`.
3. Configure server-authenticated client in `src/lib/supabase/server.ts`.
4. Connect `/login` form to real Supabase email/password and Google OAuth providers.
5. Implement multi-tenant workspace cookie session matching the Client Selector.
6. Protect `(app)` route group with Next.js proxy middleware.
