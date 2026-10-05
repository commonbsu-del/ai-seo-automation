import type {
  ApiSuccess,
  ApiError,
  ApiResponse,
  PaginationMeta,
  ApiErrorCode,
} from "@/types/api";

/**
 * Creates a standard ApiSuccess payload
 */
export function success<T>(
  data: T,
  meta?: PaginationMeta,
  requestId?: string
): ApiSuccess<T> {
  return {
    ok: true,
    data,
    meta,
    requestId,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Creates a standard ApiError payload
 */
export function failure(
  code: ApiErrorCode | string,
  message: string,
  details?: unknown,
  requestId?: string
): ApiError {
  return {
    ok: false,
    error: {
      code,
      message,
      details,
    },
    requestId,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Helper to check whether an ApiResponse is an ApiSuccess
 */
export function isApiSuccess<T>(response: ApiResponse<T>): response is ApiSuccess<T> {
  return response.ok === true;
}

/**
 * Helper to check whether an ApiResponse is an ApiError
 */
export function isApiError<T>(response: ApiResponse<T>): response is ApiError {
  return response.ok === false;
}

import { NextResponse } from "next/server";

/**
 * Creates a NextResponse containing a standard ApiSuccess payload
 */
export function successResponse<T>(
  data: T,
  status = 200,
  meta?: PaginationMeta,
  requestId?: string
) {
  return NextResponse.json(success(data, meta, requestId), { status });
}

/**
 * Creates a NextResponse containing a standard ApiError payload
 */
export function errorResponse(
  code: ApiErrorCode | string,
  message: string,
  status = 400,
  details?: unknown,
  requestId?: string
) {
  return NextResponse.json(failure(code, message, details, requestId), { status });
}

