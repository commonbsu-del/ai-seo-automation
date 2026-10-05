# n8n Architecture Foundation

This directory houses the future server-side orchestration gateway between Next.js API routes and the n8n workflow pipeline.

## Architectural Security Rules

1. **Server-Side Only**:
   All communication with n8n happens exclusively inside Next.js Route Handlers (`src/app/api/...`) or Server Actions. No client component (`"use client"`) may import from this directory.

2. **Zero Browser Exposure**:
   Neither `N8N_UI_GATEWAY_URL` nor `N8N_UI_GATEWAY_SECRET` may ever have the `NEXT_PUBLIC_` prefix or be passed to browser bundles.

3. **Client-Context Integrity**:
   Every n8n trigger must receive the verified `clientId` derived from the user's server-authenticated session, preventing unauthorized cross-client execution.

4. **Action Registry Mapping**:
   | Action Name | Target Workflow | Description |
   | :--- | :--- | :--- |
   | `manager_message` | SEO-00 SEO Manager | Conversational SEO analysis & decision support |
   | `research_keywords` | SEO-10 Keyword Intelligence | Cluster discovery, volume & intent scoring |
   | `refresh_rankings` | SEO-11 Rank Checker | On-demand SERP check & position recalculation |
   | `audit_product(s)` | SEO-12 Product SEO | E-commerce catalog crawls & canonical/schema checks |
   | `refresh_competitor` | SEO-13 Competitor Intel | Website change detection & keyword gap checks |
   | `generate_report` | SEO-14 Reporting Engine | Weekly & monthly executive PDF & interactive compilation |
