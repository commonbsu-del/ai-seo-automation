/**
 * Shared SEO domain types across BrandSure SEO platform.
 * These represent core cross-cutting entity concepts, priorities, and telemetry states.
 * Workflow-specific payload contracts will be added as each workflow is integrated.
 */

export type SeoPriority = "critical" | "high" | "medium" | "low";

export type SeoEntityType =
  | "keyword"
  | "product"
  | "collection"
  | "page"
  | "competitor"
  | "url"
  | "cluster"
  | "site";

export type SeoStatus =
  | "healthy"
  | "needs_attention"
  | "critical"
  | "pending"
  | "audited"
  | "untracked";

export type FreshnessState =
  | "live"
  | "fresh"
  | "cached"
  | "historical"
  | "unknown";

export type WorkflowStatus =
  | "idle"
  | "queued"
  | "running"
  | "completed"
  | "failed";

export interface ClientSummary {
  id: string;
  name: string;
  domain: string;
  websiteUrl: string;
  status: "Active" | "Setup Required" | "Paused" | "Deactivated";
}
