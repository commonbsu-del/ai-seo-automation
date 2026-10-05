/**
 * Future Server-Side n8n Integration Types
 * 
 * CRITICAL ARCHITECTURAL CONSTRAINTS:
 * 1. n8n workflows MUST ONLY be triggered from server-side Next.js code (Route Handlers / Server Actions).
 * 2. Browser code must NEVER directly call n8n webhook URLs or receive N8N_UI_GATEWAY_SECRET.
 * 3. Every workflow payload must include a verified clientId from the authenticated session.
 * 4. Workflow IDs and webhook paths are server-side secrets, never scattered in React components.
 */

export type N8nWorkflowAction =
  | "manager_message"      // SEO-00: SEO Manager intelligence
  | "research_keywords"    // SEO-10: Keyword Intelligence
  | "refresh_rankings"     // SEO-11: Rank Checker
  | "audit_product"        // SEO-12: Single product audit
  | "audit_products"       // SEO-12: Bulk catalog audit
  | "refresh_competitor"   // SEO-13: Competitor intelligence
  | "generate_report";     // SEO-14: Client report compilation

export interface N8nGatewayPayload<T = Record<string, unknown>> {
  action: N8nWorkflowAction;
  clientId: string;
  userId: string;
  data: T;
  requestId: string;
  timestamp: string;
}

export interface N8nJobResponse {
  jobId?: string;
  status: "queued" | "running" | "completed" | "failed";
  estimatedDurationSeconds?: number;
  message?: string;
}
