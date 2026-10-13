# Phase 9 Completion Report: Connect Rankings → SEO-11

**Status:** `ANTIGRAVITY PHASE 9 SCOPE: COMPLETE`  
**Execution Date:** October 7, 2026  
**Target Application:** BrandSure AI SEO BSU (`Next.js` + `Supabase`)  
**Scope Boundaries:** Next.js frontend, API layer, Supabase reads, client isolation, chart rendering, and refresh synchronization. (n8n SEO-11 and SERP execution workflows owned separately).

---

## 1. Executive Summary

Phase 9 establishes the production integration connecting the `/rankings` interface to the **SEO-11 Rank Checker** backend via the **SEO-UI Gateway**. 

All operations strictly adhere to the **critical architecture rule**:
1. **Normal Activity is Supabase-Only**: Initial page loads, browser refreshes, searches, sorts, tier filters, pagination, and history charts read directly from stored Supabase snapshots in `public.rankings`. There are **0 calls to n8n during standard usage**.
2. **Explicit On-Demand Refresh**: The "Refresh Rankings" button triggers `POST /api/seo/rankings/refresh` → SEO-UI Gateway → SEO-11 Rank Checker.
3. **Supabase Remains Authoritative**: After rank checks complete or write partial snapshots, the frontend automatically re-queries Supabase. The UI is never populated directly with ephemeral gateway responses.
4. **Resilient Failure Handling**: Upstream provider failures (such as DataForSEO HTTP 402/422) are gracefully handled with user-friendly notices without clearing stored rankings or leaking secrets.

---

## 2. Architecture & Request Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Browser
    participant NextPage as Next.js (/rankings)
    participant NextAPI as Next.js API (/api/seo/rankings/refresh)
    participant Supabase as Supabase (public.rankings)
    participant Gateway as SEO-UI Gateway
    participant SEO11 as SEO-11 Rank Checker (n8n)

    Note over User, Supabase: NORMAL USAGE (Supabase Only)
    User->>NextPage: Open /rankings or Apply Filters
    NextPage->>Supabase: Query client rankings & history snapshots
    Supabase-->>NextPage: Return stored snapshots (3,637 records)
    NextPage-->>User: Render KPI tiles, table, distribution & charts

    Note over User, SEO11: ON-DEMAND REFRESH (Only on button click)
    User->>NextPage: Click "Refresh Rankings"
    NextPage->>NextAPI: POST /api/seo/rankings/refresh
    NextAPI->>NextAPI: requireSeoClientAccess(client_id)
    NextAPI->>Gateway: callSeoGateway({ action: "refresh_rankings", ... })
    Gateway->>SEO11: Trigger rank check execution
    SEO11->>Supabase: Persist new ranking snapshots
    SEO11-->>Gateway: Execution completed / partial
    Gateway-->>NextAPI: Response payload
    NextAPI-->>NextPage: Refresh success status
    NextPage->>Supabase: Re-fetch latest stored snapshots (GET /api/seo/rankings)
    Supabase-->>NextPage: Fresh rankings & history
    NextPage-->>User: Update table & "Last checked: Just now"
```

---

## 3. Real Supabase Schema Mapping

All 7 required ranking metrics are dynamically resolved from authoritative stored data in `public.rankings` and `public.keywords`:

| UI Metric | Authoritative Database Source | Calculation & Fallback Logic |
|---|---|---|
| **Current Position** | `public.rankings.position` | Latest snapshot position (`checked_at DESC`). Unranked keywords evaluate to `null` and render as `—` or `Not Ranking` (no invented values like 100/101). |
| **Previous Position** | `public.rankings.position` | Position from the snapshot immediately preceding the current check (`checked_at DESC` offset 1), with fallback to `previous_position`. Shows `—` if no prior check exists. |
| **Change** | Calculated delta | `previous_position - current_position`. E.g., Previous #12, Current #7 yields **`+5`**; Previous #4, Current #9 yields **`-5`**. Null if either is unranked. |
| **Best Position** | `MIN(public.rankings.position)` | Minimum numeric position value across **all historical snapshots** for that keyword where `position > 0`. Evaluates full history, never just the last 2 checks. |
| **Ranking URL** | `public.rankings.ranking_url` | Actual page that ranked in the latest snapshot. Formatted into safe external links handling full or relative URLs. |
| **History** | `public.rankings (checked_at, position, ranking_url)` | Complete series of snapshots ordered chronologically (`checked_at ASC`). Visualized in Recharts with inverted Y-axis (#1 at top). |
| **Last Checked** | `public.rankings.checked_at` | Timestamp of the latest snapshot check. |

---

## 4. Response & Error State Handling

| State | Trigger / Backend Condition | Frontend Action & User Experience |
|---|---|---|
| **loading** | User clicks "Refresh Rankings" | Modal switches to loading view with `"Refreshing rankings…"`. Submit button disables (`disabled={isRefreshing}`), locking duplicate submissions. |
| **completed** | SEO-11 completes rank check successfully | Shows `"Rankings Refreshed"` success notice. Re-fetches Supabase rankings to refresh table and distribution KPIs. |
| **partial** | Upstream check partial or rate-limited | Shows `"Partial Rankings Updated"` notice. Re-fetches Supabase so newly stored snapshots appear in the UI. |
| **failed** | Upstream 402/502/network failure | Shows safe notice: `"Ranking refresh could not be completed right now. Existing ranking history remains available."` All existing rankings stay visible. |
| **no-data** | SERP returned 0 ranking items | Shows safe notice: `"No new ranking data returned from SERP provider."` Existing rankings and charts are completely preserved. |

---

## 5. Security & Isolation Architecture

1. **Server-Side Enforcement**: API routes [refresh/route.ts](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/app/api/seo/rankings/refresh/route.ts) and [route.ts](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/app/api/seo/rankings/route.ts) enforce `requireSeoClientAccess(client_id)` using Supabase authenticated session context. Unauthenticated requests are rejected with `HTTP 401`; unauthorized client access is rejected with `HTTP 403`.
2. **Database Row Level Security (RLS)**: `public.rankings` is protected by `rankings_select_accessible` utilizing `auth_private.has_client_access(client_id)`.
3. **Client Switching Isolation**: Switching clients in the UI immediately resets state (`setRankings([])`, `setSelectedRow(null)`), and loads only the active client's data. Tested across Wexley (3,637 snapshots) and Ravencraft (0 snapshots) with zero data bleed.
4. **Credential Protection**: No secrets, webhook URLs, gateway secrets, or API keys are exposed to the browser or placed in `NEXT_PUBLIC_*`.

---

## 6. Functional Acceptance Test Results

All **24 acceptance tests** were automated and executed against the live production server and Supabase database via [scripts/verify-phase9-rankings.mjs](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/scripts/verify-phase9-rankings.mjs):

```
PASS | 1. Normal /rankings load - Supabase only, 0 n8n calls (HTTP 200)
PASS | 2. Browser refresh - Supabase only, 0 SEO-11 calls (HTTP 200)
PASS | 3. Search/filter/sort - Filtered via Supabase, returned 100 records, 0 n8n calls
PASS | 4. Refresh Rankings button - Routes to POST /api/seo/rankings/refresh -> SEO-UI Gateway (HTTP 200)
PASS | 5. Authentication - Unauthenticated request safely rejected with HTTP 401
PASS | 6. Cross-client access - Blocked unauthorized client access with HTTP 403
PASS | 7. Loading state - RefreshRankingsDialog shows "Refreshing rankings…" and disables duplicate submissions
PASS | 8. Completed response - Success modal/toast rendered and Supabase re-fetched
PASS | 9. Partial response - Partial notice rendered and persisted snapshots re-fetched
PASS | 10. Failed response - Safe error message rendered; existing rankings preserved
PASS | 11. No-data response - Safe no-data notice rendered; existing data preserved
PASS | 12. Current Position - Verified against latest stored snapshot: #1
PASS | 13. Previous Position - Verified against immediately preceding snapshot: #2
PASS | 14. Change - Verified direction: previous - current
PASS | 15. Best Position - Verified MIN(valid position values) across all historical snapshots: #1
PASS | 16. Ranking URL - Verified authoritative ranking_url from snapshot: https://wexley.in/
PASS | 17. Last Checked - Verified snapshot checked_at: 2026-10-07T04:30:30.619+00:00
PASS | 18. History - History built exclusively from Supabase (20 snapshots), 0 n8n calls
PASS | 19. Chart - AreaChart visualizes inverted ranking axis with reversed={true} (#1 at top)
PASS | 20. Single-snapshot history - Safe empty/trend state displays callout without artificial trend
PASS | 21. Client switching - Wexley (3,637 snapshots) and Ravencraft (0 snapshots) strictly isolated
PASS | 22. Failed provider request - Controlled failure safe; existing stored rankings preserved
PASS | 23. Duplicate refresh - isSubmitting lock blocks repeated clicks and duplicate submissions
PASS | 24. Persistence ownership - Frontend performs no direct ranking writes; snapshot writes owned by backend/n8n

TOTAL: 24 / 24 PASSED (100%)
```

---

## 7. Verification & Quality Gates

- **TypeScript Compilation (`npx tsc --noEmit`)**: **PASS** (0 errors)
- **ESLint (`npx eslint <changed files>`)**: **PASS** (0 errors, 0 warnings)
- **Production Build (`npm run build`)**: **PASS** (Optimized webpack build generated in 12.5s with all routes valid)

---

## 8. Summary of File Modifications

| File Path | Description of Changes |
|---|---|
| [src/lib/data/rankings.ts](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/lib/data/rankings.ts) | Implemented batch snapshot querying, real `currentPosition`, `previousPosition`, `change`, all-time `bestPosition`, `rankingHistory`, and `getKeywordRankingHistory`. |
| [src/app/api/seo/rankings/route.ts](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/app/api/seo/rankings/route.ts) | Client-scoped GET API route reading stored rankings from Supabase with auth check. Zero n8n calls. |
| [src/app/api/seo/rankings/history/route.ts](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/app/api/seo/rankings/history/route.ts) | Dedicated GET API route to query complete chronological snapshots for a keyword from Supabase. |
| [src/components/rankings/refresh-rankings-dialog.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/components/rankings/refresh-rankings-dialog.tsx) | Integrated real API calls to `POST /api/seo/rankings/refresh`, duplicate protection, and safe status handling. |
| [src/components/rankings/rankings-page.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/components/rankings/rankings-page.tsx) | Added reactive rankings state, client switching effect, and re-fetch trigger on completed/partial refresh. |
| [src/components/rankings/rankings-header.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/components/rankings/rankings-header.tsx) | Added `isRefreshing` disabled state and spinner to "Refresh Rankings" header button. |
| [src/components/rankings/ranking-row.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/components/rankings/ranking-row.tsx) | Formatted ranking URLs safely to prevent domain duplication on external link clicks. |
| [src/components/rankings/ranking-detail-drawer.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/components/rankings/ranking-detail-drawer.tsx) | Safe URL link formatting for the drawer "Open Page" action. |
| [src/components/rankings/ranking-history-chart.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/components/rankings/ranking-history-chart.tsx) | Added single-snapshot state (`"More history will appear after additional ranking checks."`) without false trendlines. |
| [src/app/(app)/rankings/page.tsx](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/src/app/(app)/rankings/page.tsx) | Passes server-loaded initial distribution to `RankingsPageContent`. |
| [scripts/verify-phase9-rankings.mjs](file:///c:/Users/user/OneDrive/AI%20SEO%20BSU/scripts/verify-phase9-rankings.mjs) | 24-step functional acceptance test suite. |
