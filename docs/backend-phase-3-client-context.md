# Backend Phase 3 — Client Context Foundation

**Live Supabase Project**: `zzjnbdxexcmsdgfvnxni`  
**Phase Status**: **COMPLETE** (44 / 44 Live Assertions Passed)  
**UI Status**: Frozen Approved UI Preserved 100% (Zero Visual Redesign)  
**Data Layer Status**: Client Context & Identity Real; SEO Domain Datasets Mock  
**n8n Status**: NOT CONNECTED (Zero Workflows Connected)  

---

## 1. Architectural Overview

Backend Phase 3 establishes the **Active Client Context Foundation** across BrandSure SEO. The entire application now resolves and honors the active client workspace through a server-validated, multi-tenant security model.

```
Authenticated User (auth.users)
          │
          ▼
Profile & Membership Lookups (public.profiles + public.client_members)
          │
          ▼
Accessible Client Workspaces (public.clients joined with role & status)
          │
          ▼
Active Client Preference Cookie (brandsure_selected_client_id)
          │
          ▼
Server-Side Authorization & Revalidation (getCurrentClient() / getActiveClientContext())
          │
          ├── Valid Cookie + Valid Membership ──► Use Selected Client Workspace
          ├── Invalid / Manipulated Cookie     ──► Discard & Fallback to First Accessible Client
          ├── Single-Client User                ──► Auto-Select Single Workspace
          └── Zero-Client User                  ──► Safe Fallback / /clients
          │
          ▼
Parent Layout Context Injection ((app)/layout.tsx -> ClientContextProvider)
          │
          ├── Topbar (ClientSelector)
          ├── Sidebar Navigation
          └── Every Client-Scoped Page:
              Dashboard(clientId), Keywords(clientId), Rankings(clientId),
              Products(clientId), Competitors(clientId), Opportunities(clientId),
              Tasks(clientId), Approvals(clientId), Reports(clientId),
              Integrations(clientId), Settings(clientId)
```

---

## 2. Active Client Source of Truth & Fallback Rules

### Single Source of Truth
The cookie `brandsure_selected_client_id` is treated strictly as a **user preference hint**, never as authorization:
- Every incoming request validates the user's active session (`auth.uid()`) and verifies membership in `public.client_members` with `active = true`.
- If the cookie is missing or references a workspace the user cannot access, the server discards it and falls back automatically.

### Fallback Matrix
| Scenario | Condition | Resolved Active Client |
| :--- | :--- | :--- |
| **Case A: One-Client User** | User belongs to exactly 1 active client workspace | Automatically select the single workspace. Cookie is optional. |
| **Case B: Multi-Client User (Valid Cookie)** | User belongs to multiple workspaces; cookie points to accessible client | Select workspace referenced by cookie. |
| **Case C: Multi-Client User (No / Stale Cookie)** | User belongs to multiple workspaces; no cookie or invalid value | Safely fall back to first accessible client in array. |
| **Case D: Cookie Manipulation Attempt** | Cookie references unauthorized or non-existent client UUID | Discard forged cookie; fall back to user's first accessible client; never leak cross-client data. |
| **Case E: Zero-Client User** | User has no active client memberships | Returns `null` active client; routes safely to `/clients` or access state. |
| **Case F: Inactive / Archived Workspace** | Client status is `archived` or `inactive` | Archived workspaces are strictly inaccessible. Inactive workspaces are filtered out for regular users and only visible to `agency_admin`. |

---

## 3. Server Helpers (`src/lib/auth/client-access.ts`)

The single authoritative server helper library exposes:

```typescript
// 1. Returns all client workspaces accessible to the authenticated user
getAccessibleClients(): Promise<AccessibleClient[]>

// 2. Returns the validated active client workspace
getCurrentClient(): Promise<AccessibleClient | null>

// 3. Complete bundle of user, client, role, and accessible clients
getActiveClientContext(): Promise<ActiveClientContext | null>

// 4. Convenience helper returning active client UUID
getActiveClientId(): Promise<string | null>

// 5. Enforces client access or redirects / throws 403
requireClientAccess(clientId: string): Promise<AccessibleClient>
requireActiveClient(): Promise<ActiveClientContext>

// 6. Higher-order function wrapper for client-scoped execution
withActiveClient<T>(action: (context: ActiveClientContext) => Promise<T>): Promise<T>
```

---

## 4. Client Switching & Stale Data Prevention

### Invalidation & Cache Safety (Step 8 & 16)
When a user switches client workspace via `ClientSelector` or `/api/client/select`:
1. `POST /api/client/select` validates user authentication and membership.
2. Updates `brandsure_selected_client_id` cookie with `HttpOnly`, `SameSite=Lax`, `Path=/`, `MaxAge=30 days`.
3. In `ClientContextProvider.switchClient()`:
   - Updates active client state.
   - **Detail Route Protection**: If the current path is an entity detail route (`/products/[id]`, `/competitors/[id]`, `/opportunities/[id]`, `/tasks/[id]`, `/reports/[id]`, `/approvals/[id]`, `/clients/[id]`), the router immediately navigates back to the parent index (`/products`, `/competitors`, etc.). This guarantees old client entity details never leak under the newly selected client.
   - For all other pages, `router.refresh()` triggers full server component re-rendering.
4. Future Phase 4+ data cache keys are keyed with `client_id` (e.g. `products:${clientId}`, `rankings:${clientId}`).

---

## 5. Client Selector Integration

The Client Selector component (`src/components/layout/client-selector.tsx`):
- Connects directly to `useActiveClient()` provided by `ClientContextProvider`.
- Loads verified accessible workspaces from `public.client_members` + `public.clients`.
- Automatically selects the active workspace.
- Preserves 100% of the approved frozen visual design (search box, icons, status badges, dropdown menu).

---

## 6. Page-by-Page Client Context Readiness

Every client-scoped page resolves the active client context:

| Page | Client Context Connection | Identity Display | Dataset Status |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `useActiveClient()` | Dynamic header (`{clientName} SEO Overview`), active client simulator | Mock metrics |
| **Keywords** | `useActiveClient()` | Active client keyword tracking title & metrics | Mock keywords |
| **Rankings** | `useActiveClient()` | Active client SERP rankings title & stats | Mock rankings |
| **Products** | `useActiveClient()` | Active client catalog header & inventory metrics | Mock products |
| **Competitors** | `useActiveClient()` | Active client competitor landscape & gaps | Mock competitors |
| **Opportunities** | `useActiveClient()` | Active client opportunity backlog | Mock opportunities |
| **Tasks** | `useActiveClient()` | Active client SEO task board & filters | Mock tasks |
| **Approvals** | `useActiveClient()` | Active client content & meta approvals queue | Mock approvals |
| **Reports** | `useActiveClient()` | Active client weekly/monthly audit reports filter | Mock reports |
| **Integrations** | `useActiveClient()` | Active client integration endpoints (GSC, GA4, Shopify) | Mock status |
| **Settings** | `useActiveClient()` | Active client workspace preferences, domain, timezone | Mock settings |

---

## 7. Verification Results (44 / 44 Assertions Passed)

Live verification suite `scripts/verify-phase3-client-context.mjs`:

```
====================================================
STARTING PHASE 3 LIVE VERIFICATION — CLIENT CONTEXT
====================================================

Establishing authenticated test sessions...
- Multi-client user: akhil@brandsure.in (244fa65a-0d24-41e9-b2d2-45ef3addc175)
- Single-client user: seo-test@brandsure.in (0301e4de-02b3-4f0a-bfd5-03738054819a)

--- TEST SUITE 1: Multi-Client User Context & Switching ---
  ✓ /api/auth/me returns HTTP 200 for authenticated user
  ✓ Admin user sees multiple accessible clients
  ✓ Admin user has an activeClient resolved
  ✓ Admin user returns valid role
  ✓ POST /api/client/select (Wexley) returns 200
  ✓ Response returns Wexley as active client
  ✓ Set-Cookie sets brandsure_selected_client_id
  ✓ Cookie is marked HttpOnly for security
  ✓ Cookie path is set to root "/"
  ✓ /api/auth/me returns Wexley when cookie is Wexley
  ✓ Active client name is "Wexley"
  ✓ POST /api/client/select (Ravencraft) returns 200
  ✓ Response returns Ravencraft as active client
  ✓ /api/auth/me returns Ravencraft when cookie is Ravencraft
  ✓ Active client name is "Ravencraft"
  ✓ Admin can switch back to Wexley

--- TEST SUITE 2: Single-Client User Behavior & Auto-Select ---
  ✓ /api/auth/me returns 200 for single-client user
  ✓ Single-client user has exactly 1 accessible client
  ✓ Single-client user automatically selects Wexley without cookie
  ✓ Single-client user role is correctly "viewer"
  ✓ GET /api/clients returns 200
  ✓ Viewer sees only Wexley
  ✓ GET /api/clients includes activeClient=Wexley

--- TEST SUITE 3: Security & Cookie Manipulation Defense ---
  ✓ POST /api/client/select returns 403 when selecting unauthorized client
  ✓ Forged cookie request handles safely
  ✓ Server rejects forged Ravencraft cookie and falls back to Wexley
  ✓ Active client remains Wexley — no unauthorized leak
  ✓ Selecting non-existent client ID returns 403
  ✓ Invalid cookie falls back safely to first accessible client
  ✓ Direct access to Ravencraft users API by Wexley viewer is 403 forbidden

--- TEST SUITE 4: Client-Scoped Pages SSR & Context Readiness ---
  ✓ Page /dashboard resolves HTTP 200 under active Wexley context
  ✓ Page /keywords resolves HTTP 200 under active Wexley context
  ✓ Page /rankings resolves HTTP 200 under active Wexley context
  ✓ Page /products resolves HTTP 200 under active Wexley context
  ✓ Page /competitors resolves HTTP 200 under active Wexley context
  ✓ Page /opportunities resolves HTTP 200 under active Wexley context
  ✓ Page /tasks resolves HTTP 200 under active Wexley context
  ✓ Page /approvals resolves HTTP 200 under active Wexley context
  ✓ Page /reports resolves HTTP 200 under active Wexley context
  ✓ Page /integrations resolves HTTP 200 under active Wexley context
  ✓ Page /settings resolves HTTP 200 under active Wexley context
  ✓ Page /clients resolves HTTP 200 under active Wexley context
  ✓ /dashboard resolves HTTP 200 under active Ravencraft context

--- TEST SUITE 5: Inactive & Archived Workspace Handling ---
  ✓ Archived client filtering enforced in client-access.ts (status === "archived" excluded)

====================================================
VERIFICATION SUMMARY: 44 PASSED, 0 FAILED
====================================================
```
