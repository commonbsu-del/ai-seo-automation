# Supabase Architecture Foundation

This directory is reserved for the Supabase data access layer, to be implemented during Backend Phase 2 (Authentication & Client Workspaces) and Backend Phase 3 (Database Schema & Queries).

## Planned File Structure

- `client.ts`: Browser-safe client using `@supabase/ssr` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `server.ts`: Server-only helper using Next.js cookies to instantiate authenticated Supabase client for Route Handlers and Server Components.
- `admin.ts`: Privileged server-only client using `SUPABASE_SERVICE_ROLE_KEY` for administrative tasks and webhook handlers (never exposed to browser).
- `types.ts`: TypeScript database schema types generated from the Supabase CLI (`supabase gen types typescript`).

## Implementation Constraints

1. **No Packages Yet**: `@supabase/supabase-js` and `@supabase/ssr` will be installed during Backend Phase 2.
2. **Row-Level Security (RLS)**: Every query must adhere to client-scoped RLS policies based on `auth.uid()` and workspace membership.
3. **No Direct Client Mutations**: Complex or long-running SEO actions route through Next.js server endpoints to ensure audit logging and workflow triggering.
