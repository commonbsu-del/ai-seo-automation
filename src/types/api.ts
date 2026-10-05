/**
 * Generic API types for BrandSure SEO backend data layer.
 * These types establish a standard contract between Next.js API routes,
 * server actions, and frontend client callers.
 */

export type RequestStatus =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "queued"
  | "running"
  | "partial"
  | "completed"
  | "failed";

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta?: PaginationMeta;
  requestId?: string;
  timestamp?: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  field?: string;
  details?: unknown;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  requestId?: string;
  timestamp?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/**
 * Standard HTTP/Application Error Codes for BrandSure API layer
 */
export const API_ERROR_CODES = {
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  CLIENT_ACCESS_DENIED: "CLIENT_ACCESS_DENIED",
  NOT_FOUND: "NOT_FOUND",
  INVALID_REQUEST: "INVALID_REQUEST",
  CONFLICT: "CONFLICT",
  RATE_LIMITED: "RATE_LIMITED",
  WORKFLOW_FAILED: "WORKFLOW_FAILED",
  WORKFLOW_TIMEOUT: "WORKFLOW_TIMEOUT",
  UPSTREAM_UNAVAILABLE: "UPSTREAM_UNAVAILABLE",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];
