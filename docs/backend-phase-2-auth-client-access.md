# BrandSure SEO — Backend Phase 2 Architecture Documentation
## Supabase Authentication & Multi-Tenant Client Access

**Phase**: Backend Phase 2  
**Status**: Complete  
**Frontend State**: Frozen at Commit `1cddc40` (Zero UI Redesign, Zero Layout/Visual Changes)  
**n8n Status**: Disconnected (No SEO workflows triggered)  

---

## 1. Primary Architecture Overview

Backend Phase 2 implements a zero-trust multi-tenant authentication and workspace authorization system for BrandSure SEO. The server derives the authenticated identity strictly from verified Supabase session cookies and enforces client workspace boundaries at the database level via PostgreSQL Row-Level Security (RLS) and at the application routing level via Next.js 16 server layouts and proxy conventions.

```
Authenticated User
        ↓
Supabase Auth (signInWithPassword / Google OAuth PKCE)
        ↓
auth.users.id
        ↓
public.user_client_access
        ↓
client_id + role (agency_admin, agency_manager, client_admin, client_user, viewer)
        ↓
Selected Active Client (brandsure_selected_client_id cookie, revalidated on every request)
        ↓
BrandSure SEO Workspace
```

### Core Security Tenet: Browser Never Decides Identity
The frontend browser is never allowed to dictate identity through request parameters (e.g. `{ "user_id": "123" }` is strictly prohibited). The authenticated user identity is derived exclusively from server cookies using `@supabase/ssr` with verified claims.

---

## 2. Database Schema & Multi-Tenant Model

The database migration is located in `supabase/migrations/20261005_phase2_auth_and_client_access.sql`.

### 2.1 `public.profiles`
Associated with `auth.users` via primary key cascade:
- `id` (uuid, PK, references `auth.users(id)` ON DELETE CASCADE)
- `email` (text, NOT NULL)
- `display_name` (text)
- `avatar_url` (text, nullable)
- `created_at` (timestamptz, DEFAULT now())
- `updated_at` (timestamptz, DEFAULT now())

*Note*: Authorization roles are NOT stored in profiles. Roles are strictly client-scoped in `user_client_access`.

### 2.2 `public.clients`
Client workspace records:
- `id` (uuid, PK, DEFAULT gen_random_uuid())
- `name` (text, NOT NULL)
- `slug` (text, UNIQUE, NOT NULL)
- `domain` (text)
- `website_url` (text)
- `industry` (text)
- `status` (text, CHECK IN ('Active', 'Setup Required', 'Paused', 'Inactive', 'Archived'))
- `country`, `timezone`, `primary_market`, `primary_location`, `language`, `business_type`
- `created_at`, `updated_at`

### 2.3 `public.user_client_access` (Core Access Table)
Defines the many-to-many relationship between authenticated users and client workspaces:
- `user_id` (uuid, references `auth.users(id)` ON DELETE CASCADE)
- `client_id` (uuid, references `public.clients(id)` ON DELETE CASCADE)
- `role` (text, CHECK IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user', 'viewer'))
- `created_at` (timestamptz, DEFAULT now())
- `created_by` (uuid, nullable)
- **Primary Key**: `(user_id, client_id)`

### 2.4 `public.client_invitations`
Tracks invitations to client workspaces:
- `id` (uuid, PK, DEFAULT gen_random_uuid())
- `client_id` (uuid, references `public.clients(id)` ON DELETE CASCADE)
- `email` (text, NOT NULL, normalized lowercase)
- `role` (text, CHECK IN ('agency_admin', 'agency_manager', 'client_admin', 'client_user', 'viewer'))
- `status` (text, CHECK IN ('pending', 'accepted', 'revoked', 'expired'))
- `invited_by` (uuid, nullable)
- `created_at` (timestamptz, DEFAULT now())
- `expires_at` (timestamptz, DEFAULT now() + interval '7 days')
- `accepted_at` (timestamptz, nullable)

---

## 3. Non-Recursive Row-Level Security (RLS) Model

To prevent infinite RLS recursion when policies on `user_client_access` evaluate workspace membership, secure helper functions are encapsulated inside a dedicated `auth_private` schema:

1. **`auth_private.has_client_access(target_client_id uuid)`**:
   - `SECURITY DEFINER` with `SET search_path = ''`.
   - Checks if `auth.uid()` has an active membership record in `public.user_client_access` for `target_client_id`.
   - Revoked from `PUBLIC`; only executable by `authenticated` and `service_role`.

2. **`auth_private.can_manage_client_users(target_client_id uuid)`**:
   - Checks if `auth.uid()` holds `agency_admin`, `agency_manager`, or `client_admin` for `target_client_id`.

3. **RLS Policies Applied**:
   - `profiles`: Select own profile OR profiles of users sharing an authorized client workspace.
   - `clients`: Select ONLY clients where `auth_private.has_client_access(id) = true`.
   - `user_client_access`: Select own memberships OR memberships belonging to clients where the user has access.
   - `client_invitations`: Select and manage ONLY if user has management permissions for that client.

---

## 4. Roles & Permission Enforcement

Defined in `src/lib/auth/roles.ts`:

| Role | UI Display Label | Permissions |
| :--- | :--- | :--- |
| `agency_admin` | Agency Admin | Full agency-level access across all client workspaces; can assign any role. |
| `agency_manager`| Agency Manager | Can manage workspaces and team assignments; cannot escalate to agency_admin. |
| `client_admin` | Client Admin | Can manage users, settings, and integrations for their own client workspace. |
| `client_user` | Client User | Standard access to view and manage client SEO data, tasks, and reports. |
| `viewer` | Viewer | Read-only access to rankings, performance, and reports. |

### Role Escalation Defense
- Server-side check `canAssignRole(inviterRole, targetRole)` blocks privilege escalation.
- A `Client Admin` or `Agency Manager` cannot invite or create an `Agency Admin`.
- A `Viewer` or `Client User` cannot invite any users or modify roles.

---

## 5. Next.js 16 Session Refresh & Route Protection (`src/proxy.ts`)

In Next.js 16 App Router, the `src/proxy.ts` convention handles SSR session refresh and route protection:
1. Intercepts incoming requests.
2. Refreshes Supabase session tokens and sets updated cookies on both request and response.
3. Checks verified identity using `supabase.auth.getClaims()`.
4. Redirects unauthenticated requests to `/login?next=<path>` (with open-redirect prevention).
5. Redirects authenticated requests to `/login` back to `/dashboard`.

---

## 6. Client Selection & Cross-Client Isolation

1. **Active Client Selection**:
   - Stored in cookie `brandsure_selected_client_id`.
   - **Critical Rule**: The cookie is never trusted as authorization. Every server action and route handler validates that `auth.uid()` has an entry in `user_client_access` for the requested client ID.
   - If cookie is missing or invalid, falls back to the first accessible client.
   - If user has 0 accessible clients, redirects to empty access flow.

2. **Direct Client URL Protection**:
   - Implemented in `src/app/(app)/clients/[id]/layout.tsx`.
   - Prevents a user with access only to Wexley from accessing `/clients/ravencraft` or any child route (`/clients/[id]/users`, `/clients/[id]/integrations`, `/clients/[id]/settings`).
   - Rejection occurs server-side before child page components are rendered.

---

## 7. Authentication Endpoints & Flow

1. **Email / Password Sign-In**:
   - Connected in `src/app/login/page.tsx` using `supabase.auth.signInWithPassword`.
   - Handles loading states, validation errors, invalid credential banner, and redirect preservation.

2. **Google OAuth SSO**:
   - Connected in `src/app/login/page.tsx` using `supabase.auth.signInWithOAuth` with PKCE.
   - Redirects to `/auth/callback`.
   - Route handler `src/app/auth/callback/route.ts` exchanges PKCE code for session using verified SSR client.
   - Errors route to `src/app/auth/auth-code-error/page.tsx`.
   - *Note*: Only standard auth profile scopes are requested; GSC/GA4 integration scopes are not touched in Phase 2.

3. **Sign Out**:
   - Handled via `POST /api/auth/logout`.
   - Calls `supabase.auth.signOut()`, deletes selected client cookie, and redirects to `/login`.

---

## 8. Environment Variables Required

In `.env.local` (never committed to Git):
```env
NEXT_PUBLIC_APP_NAME=BrandSure SEO
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Browser safe Supabase keys:
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key-or-anon-key>

# Privileged server only key (never prefix with NEXT_PUBLIC_):
SUPABASE_SECRET_KEY=<your-secret-key-or-service-role-key>
```

---

## 9. Remaining Configuration

To connect this application to your existing Supabase project:
1. Paste your Supabase Project URL, Publishable/Anon Key, and Secret/Service Role Key into `.env.local`.
2. Run the migration `supabase/migrations/20261005_phase2_auth_and_client_access.sql` in your Supabase SQL Editor.
3. In Supabase Dashboard -> **Authentication** -> **URL Configuration**:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback`
4. If using Google Login:
   - In Supabase Dashboard -> **Authentication** -> **Providers** -> **Google**:
   - Enable Google provider and paste your Google OAuth Client ID and Secret.
