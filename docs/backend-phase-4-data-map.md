# Backend Phase 4 — Data Source Mapping & Architecture Blueprint

**Status**: Phase 4 Planning & Mapping Complete  
**Live Project**: `zzjnbdxexcmsdgfvnxni`  
**Security Posture**: Client-Scoped (`client_id = clientId`), Authenticated RLS Only, Zero Service Role Leaks  
**Workflow Rules**: **ZERO n8n Workflows Connected; READ Stored Data Only**

---

## 1. Executive Table Decisions: Legacy vs Authoritative

| Domain | Candidate Tables | Authoritative Decision | Justification |
| :--- | :--- | :--- | :--- |
| **Rankings** | `rankings` (2,580 rows)<br>`seo_rankings` (17 rows) | **`public.rankings`** | `rankings` contains the full production SERP history with foreign key `keyword_id`, position, previous position, ranking URL, and check timestamps. `seo_rankings` is a legacy/snapshot table with only 17 rows. |
| **Keywords** | `keywords` (1,385 rows)<br>`keyword_metrics` (2,244 rows)<br>`seo_keyword_metrics` (27 rows) | **`public.keywords` + `public.keyword_metrics`** | `keywords` is the comprehensive keyword repository with normalized terms, latest metrics, categories, intents, and search volumes. Joined with `keyword_metrics` for historical snapshots. |
| **Products** | `products` (226 rows)<br>`collections` (15 rows)<br>`pages` (34 rows) | **`public.products`** | Full Shopify and catalog product repository with handles, URLs, product types, vendors, descriptions, image metadata, and SEO titles/descriptions. |
| **Competitors** | `seo_competitors` (28 rows)<br>`competitors` (2 rows) | **`public.seo_competitors`** | `seo_competitors` is actively populated with 28 competitors, 842 competitor URLs (`seo_competitor_urls`), and 347 competitor keywords (`seo_competitor_keywords`). The 2-row `competitors` table is legacy. |
| **Opportunities**| `seo_findings` (61 rows)<br>`seo_keyword_opportunities` (4 rows) | **`public.seo_findings`** | Contains structured findings with `opportunity_type`, `priority_score`, `severity`, recommendations, evidence, and entity linkage. `seo_keyword_opportunities` is used for supplementary keyword-specific opportunities. |
| **Tasks** | `seo_tasks` (4 rows)<br>`seo_task_history` (18 rows) | **`public.seo_tasks`** | Stores full task workflow records with task types, priorities, statuses, assignee references, due dates, and evidence payloads. |
| **Approvals** | `seo_approvals` (3 rows)<br>`seo_approval_history` (8 rows) | **`public.seo_approvals`** | Authoritative content and metadata approval queue containing entity references, old values, new values, confidence scores, and change reasons. |
| **Reports** | `seo_reports` (5 rows) | **`public.seo_reports`** | Complete executive and automated report repository containing JSON metrics (`gsc_metrics`, `ga4_metrics`, `ranking_metrics`), executive summaries, and generation timestamps. |
| **Integrations** | `client_integrations` (8 rows)<br>`sync_runs` (141 rows) | **`public.client_integrations` + `public.sync_runs`** | Real integration configurations across GSC, GA4, Shopify, with sync logs and status indicators. Secret credentials (`credential_reference`) are strictly excluded from frontend delivery. |
| **Dashboard** | `page_analytics` (113 rows)<br>`gsc_monthly_comparisons` (568 rows)<br>`rankings` (2,580 rows)<br>`products` (226 rows) | **Aggregated Read Model** | Pre-computed summary aggregation calculated server-side across verified client-scoped tables. |

---

## 2. Page-by-Page Data Mapping Specifications

### 2.1 Keywords Page
- **Page Route**: `/keywords`
- **Current Mock Source**: `@/data/mock-keywords.ts` (`MOCK_KEYWORDS`)
- **Real Supabase Source**: `public.keywords` (1,385 rows)
- **Primary Table**: `keywords`
- **Related Tables**: `keyword_metrics` (for historical SERP telemetry), `keyword_clusters`
- **Client Scope Field**: `keywords.client_id = activeClientId`
- **Search Fields**: `keywords.keyword` (case-insensitive ILIKE)
- **Filter Fields**:
  - `intent`: informational, transactional, commercial, navigational
  - `category`: seed category / target category
  - `status`: active, paused, discovered
  - `priority`: high, medium, low
  - `is_branded`: boolean
- **Sort Fields**: `keyword`, `latest_search_volume`, `latest_cpc`, `latest_keyword_difficulty`, `created_at`
- **Pagination Strategy**: Server-side `.range(offset, offset + limit - 1)` with `{ count: 'exact' }`, default `pageSize = 25`.
- **Empty State**: "No keywords tracked for this client workspace yet."

### 2.2 Rankings Page
- **Page Route**: `/rankings`
- **Current Mock Source**: `@/data/mock-rankings.ts` (`MOCK_RANKINGS`)
- **Real Supabase Source**: `public.rankings` (2,580 rows) joined with `public.keywords`
- **Primary Table**: `rankings`
- **Related Tables**: `keywords` (to pull `keyword`, `latest_search_volume`, `intent`)
- **Client Scope Field**: `rankings.client_id = activeClientId`
- **Search Fields**: `keywords.keyword`, `rankings.ranking_url`
- **Filter Fields**:
  - `positionTier`: Top 3 (1–3), 4–10, 11–20, 21–50, 51–100, Not Ranking (>100 or null)
  - `device`: desktop, mobile
  - `search_engine`: google
- **Sort Fields**: `position`, `previous_position`, `checked_at`, `created_at`
- **Pagination Strategy**: Server-side range with count, default `pageSize = 25`.
- **Empty State**: "No ranking records found for this workspace."

### 2.3 Products Page
- **Page Route**: `/products`
- **Current Mock Source**: `@/data/mock-products.ts` (`MOCK_PRODUCTS`)
- **Real Supabase Source**: `public.products` (226 rows)
- **Primary Table**: `products`
- **Related Tables**: `collections`, `pages`, `seo_findings` (for issue counts)
- **Client Scope Field**: `products.client_id = activeClientId`
- **Search Fields**: `title` (ILIKE), `handle` (ILIKE), `vendor` (ILIKE)
- **Filter Fields**:
  - `status`: active, draft, archived
  - `product_type`: category classification
  - `vendor`: brand vendor
- **Sort Fields**: `title`, `product_type`, `created_at`, `updated_at`
- **Pagination Strategy**: Server-side range with count, default `pageSize = 25`.
- **Empty State**: "No products imported for this client workspace."

### 2.4 Competitors Page
- **Page Route**: `/competitors`
- **Current Mock Source**: `@/data/mock-competitors.ts` (`MOCK_COMPETITORS`)
- **Real Supabase Source**: `public.seo_competitors` (28 rows)
- **Primary Table**: `seo_competitors`
- **Related Tables**: `seo_competitor_urls` (842 rows), `seo_competitor_keywords` (347 rows)
- **Client Scope Field**: `seo_competitors.client_id = activeClientId`
- **Search Fields**: `competitor_name`, `domain`
- **Filter Fields**:
  - `status`: active, paused
  - `competitor_type`: direct, indirect, market_leader
- **Sort Fields**: `competitor_name`, `domain`, `last_synced_at`, `created_at`
- **Pagination Strategy**: Server-side range with count, default `pageSize = 25`.
- **Empty State**: "No competitors configured for this workspace."

### 2.5 Opportunities Page
- **Page Route**: `/opportunities`
- **Current Mock Source**: `@/data/mock-opportunities.ts` (`MOCK_OPPORTUNITIES`)
- **Real Supabase Source**: `public.seo_findings` (61 rows) + `public.seo_keyword_opportunities` (4 rows)
- **Primary Table**: `seo_findings`
- **Related Tables**: `seo_keyword_opportunities`
- **Client Scope Field**: `seo_findings.client_id = activeClientId`
- **Search Fields**: `title`, `description`, `entity_label`
- **Filter Fields**:
  - `priority`: critical, high, medium, low
  - `severity`: critical, warning, opportunity, info
  - `status`: open, in_progress, resolved, dismissed
  - `opportunity_type`: quick_win, content_gap, technical, ranking_gain
- **Sort Fields**: `priority_score`, `confidence`, `detected_at`, `created_at`
- **Pagination Strategy**: Server-side range with count, default `pageSize = 25`.
- **Empty State**: "No opportunities identified for this client yet."

### 2.6 Tasks Page
- **Page Route**: `/tasks`
- **Current Mock Source**: `@/data/mock-tasks.ts` (`MOCK_TASKS`)
- **Real Supabase Source**: `public.seo_tasks` (4 rows)
- **Primary Table**: `seo_tasks`
- **Related Tables**: `seo_task_history` (18 rows), `seo_findings`
- **Client Scope Field**: `seo_tasks.client_id = activeClientId`
- **Search Fields**: `title`, `description`, `entity_label`
- **Filter Fields**:
  - `status`: open, in_progress, awaiting_approval, completed, cancelled
  - `priority`: critical, high, medium, low
  - `task_type`: metadata, content, technical, link, schema
- **Sort Fields**: `due_date`, `priority_score`, `created_at`, `updated_at`
- **Pagination Strategy**: Server-side range with count (List & Board share query source).
- **Empty State**: "No tasks assigned for this workspace."

### 2.7 Approvals Page
- **Page Route**: `/approvals`
- **Current Mock Source**: `@/data/mock-approvals.ts` (`MOCK_APPROVALS`)
- **Real Supabase Source**: `public.seo_approvals` (3 rows)
- **Primary Table**: `seo_approvals`
- **Related Tables**: `seo_approval_history` (8 rows), `seo_tasks`
- **Client Scope Field**: `seo_approvals.client_id = activeClientId`
- **Search Fields**: `field_name`, `change_reason`, `old_value`, `new_value`
- **Filter Fields**:
  - `status`: pending, approved, rejected
  - `risk_level`: low, medium, high
  - `change_type`: seo_title, meta_description, alt_tag, content
- **Sort Fields**: `requested_at`, `confidence`, `status`, `created_at`
- **Pagination Strategy**: Server-side range with count, default `pageSize = 25`.
- **Empty State**: "No pending approvals found."

### 2.8 Reports Page
- **Page Route**: `/reports`
- **Current Mock Source**: `@/data/mock-reports.ts` (`MOCK_REPORTS`)
- **Real Supabase Source**: `public.seo_reports` (5 rows)
- **Primary Table**: `seo_reports`
- **Related Tables**: None
- **Client Scope Field**: `seo_reports.client_id = activeClientId`
- **Search Fields**: `title`, `generated_by`
- **Filter Fields**:
  - `report_type`: weekly_performance, monthly_executive, quarterly_strategy
- **Sort Fields**: `generated_at`, `created_at`
- **Pagination Strategy**: Server-side range with count, default `pageSize = 25`.
- **Empty State**: "No reports generated for this client."

### 2.9 Integrations Page
- **Page Route**: `/integrations`
- **Current Mock Source**: Hardcoded integration card states
- **Real Supabase Source**: `public.client_integrations` (8 rows)
- **Primary Table**: `client_integrations`
- **Related Tables**: `sync_runs` (141 rows)
- **Client Scope Field**: `client_integrations.client_id = activeClientId`
- **Search Fields**: None (fixed provider set)
- **Filter Fields**: `status`: connected, disconnected, error, pending
- **Security Sanitization**: Secret fields (`credential_reference`, auth tokens) strictly omitted. Only safe metadata (`provider`, `status`, `external_account_id`, `last_sync_at`, `last_sync_status`, `last_error`) passed to client.
- **Empty State**: "No integrations configured."

### 2.10 Dashboard Page
- **Page Route**: `/dashboard`
- **Current Mock Source**: `@/data/mock-dashboard.ts` (`getDashboardData()`)
- **Real Supabase Source**: Server aggregate across:
  - `gsc_monthly_comparisons`: sum clicks, sum impressions, avg CTR, avg position
  - `page_analytics`: sum organic sessions, sum organic users, sum conversions
  - `rankings`: position distribution buckets (Top 3, 4–10, 11–20, 21–50, 51–100, >100)
  - `products`: catalog item count
  - `seo_competitors`: tracked competitors count
  - `seo_tasks`: open task count
- **Client Scope Field**: All queries filtered by `client_id = activeClientId`
- **Freshness**: Real timestamps from latest `sync_runs` / `rankings.checked_at`.
- **Empty State**: "No SEO data available yet. Connect integrations to populate metrics."
