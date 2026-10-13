/**
 * Shared types, pagination contracts, and query helpers for Supabase Server Data Layer
 */

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface QueryResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;

/**
 * Normalizes and clamps pagination parameters
 */
export function normalizePagination(params?: PaginationParams): {
  page: number;
  pageSize: number;
  offset: number;
  limit: number;
} {
  const page = Math.max(1, Math.floor(params?.page || 1));
  const rawSize = Math.floor(params?.pageSize || DEFAULT_PAGE_SIZE);
  const pageSize = Math.max(1, Math.min(rawSize, MAX_PAGE_SIZE));
  const offset = (page - 1) * pageSize;
  const limit = pageSize;

  return { page, pageSize, offset, limit };
}

/**
 * Builds standard PaginationMeta from count and normalized params
 */
export function buildPaginationMeta(
  total: number,
  page: number,
  pageSize: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
  };
}

/**
 * Formats ISO timestamps into relative or readable display dates
 */
export function formatDisplayDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

/**
 * Safely parses numeric metrics with fallback
 */
export function formatMetricNumber(val?: number | null, fallback = "—"): string {
  if (val === null || val === undefined || isNaN(val)) return fallback;
  return new Intl.NumberFormat("en-IN").format(val);
}

/**
 * Normalizes competitor and website domains consistently across client and server
 */
export function normalizeDomain(domain: string): string {
  return domain
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0];
}

