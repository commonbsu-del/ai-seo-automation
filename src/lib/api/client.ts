import type { ApiResponse, ApiError } from "@/types/api";
import { API_ERROR_CODES } from "@/types/api";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

/**
 * Common frontend HTTP client for BrandSure Next.js API routes.
 * Handles JSON serialization, parses ApiResponse<T>, handles non-2xx HTTP codes,
 * and passes AbortSignals cleanly.
 */
export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { body, headers, ...rest } = options;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    // Attempt to parse JSON response
    let json: unknown;
    try {
      json = await response.json();
    } catch {
      json = null;
    }

    if (!response.ok) {
      if (json && typeof json === "object" && "ok" in json && (json as ApiError).ok === false) {
        return json as ApiError;
      }

      return {
        ok: false,
        error: {
          code:
            response.status === 401
              ? API_ERROR_CODES.UNAUTHORIZED
              : response.status === 403
              ? API_ERROR_CODES.FORBIDDEN
              : response.status === 404
              ? API_ERROR_CODES.NOT_FOUND
              : API_ERROR_CODES.INTERNAL_ERROR,
          message:
            typeof json === "object" && json && "message" in json
              ? String((json as { message: unknown }).message)
              : `HTTP ${response.status}: ${response.statusText}`,
        },
      };
    }

    // Success response matching ApiResponse contract
    if (json && typeof json === "object" && "ok" in json) {
      return json as ApiResponse<T>;
    }

    // Wrap raw payload if API returned raw data
    return {
      ok: true,
      data: json as T,
      timestamp: new Date().toISOString(),
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        error: {
          code: API_ERROR_CODES.WORKFLOW_TIMEOUT,
          message: "Request was cancelled or timed out.",
        },
      };
    }

    return {
      ok: false,
      error: {
        code: API_ERROR_CODES.UPSTREAM_UNAVAILABLE,
        message:
          error instanceof Error ? error.message : "Network error. Failed to reach server.",
      },
    };
  }
}
