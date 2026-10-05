import { API_ERROR_CODES, type ApiErrorCode } from "@/types/api";

export class ApiErrorResponse extends Error {
  public readonly code: ApiErrorCode | string;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(
    code: ApiErrorCode | string,
    message: string,
    statusCode: number = 400,
    details?: unknown
  ) {
    super(message);
    this.name = "ApiErrorResponse";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Normalizes unknown errors into a safe, consistent format suitable for client response.
 * Prevents internal server stack traces, database secrets, or raw connection strings from leaking.
 */
export function normalizeUnknownError(error: unknown): {
  code: string;
  message: string;
  details?: unknown;
} {
  if (error instanceof ApiErrorResponse) {
    return {
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  if (error instanceof Error) {
    // Check if it's an abort error
    if (error.name === "AbortError") {
      return {
        code: API_ERROR_CODES.WORKFLOW_TIMEOUT,
        message: "Request was aborted or timed out.",
      };
    }

    return {
      code: API_ERROR_CODES.INTERNAL_ERROR,
      message: error.message || "An unexpected error occurred.",
    };
  }

  if (typeof error === "string") {
    return {
      code: API_ERROR_CODES.INTERNAL_ERROR,
      message: error,
    };
  }

  return {
    code: API_ERROR_CODES.INTERNAL_ERROR,
    message: "An internal server error occurred. Please try again.",
  };
}
