import { env } from "@/lib/env";
import { getSupabaseAccessToken } from "@/lib/supabase/client";
import type { ApiErrorDetail, ApiErrorResponse } from "@/types/api";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: readonly ApiErrorDetail[];

  constructor(options: {
    message: string;
    status: number;
    code: string;
    details?: readonly ApiErrorDetail[];
  }) {
    super(options.message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details ?? [];
  }
}

export interface ApiRequestOptions {
  readonly method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  readonly body?: unknown;
  readonly headers?: Record<string, string>;
  readonly timeoutMs?: number;
  readonly signal?: AbortSignal;
  readonly includeAuth?: boolean;
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  if (typeof record.error !== "object" || record.error === null) {
    return false;
  }
  const err = record.error as Record<string, unknown>;
  return typeof err.code === "string" && typeof err.message === "string";
}

function combineSignals(
  timeoutSignal: AbortSignal,
  externalSignal?: AbortSignal,
): AbortSignal {
  if (!externalSignal) {
    return timeoutSignal;
  }
  if (typeof AbortSignal.any === "function") {
    return AbortSignal.any([timeoutSignal, externalSignal]);
  }
  return externalSignal;
}

/**
 * Reusable typed HTTP client for communicating with the WebForge FastAPI backend.
 * Handles timeouts, Supabase JWT injection, and structured error normalization.
 */
export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const {
    method = "GET",
    body,
    headers = {},
    timeoutMs = 30000,
    signal,
    includeAuth = true,
  } = options;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${env.apiBaseUrl}${normalizedPath}`;

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (includeAuth && typeof window !== "undefined") {
    const token = await getSupabaseAccessToken();
    if (token) {
      requestHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: combineSignals(controller.signal, signal),
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload: unknown = isJson
      ? await response.json().catch(() => null)
      : await response.text().catch(() => null);

    if (!response.ok) {
      if (isApiErrorResponse(payload)) {
        throw new ApiClientError({
          status: response.status,
          code: payload.error.code,
          message: payload.error.message,
          details: payload.error.details,
        });
      }

      const fallbackMessage =
        typeof payload === "string" && payload.trim().length > 0
          ? payload
          : `Request failed with HTTP ${response.status}`;

      throw new ApiClientError({
        status: response.status,
        code: "HTTP_ERROR",
        message: fallbackMessage,
      });
    }

    return payload as TResponse;
  } catch (error: unknown) {
    if (error instanceof ApiClientError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      // Only report REQUEST_TIMEOUT if our internal timeout timer aborted the request.
      // External AbortController cancellations (e.g. React StrictMode / unmount) should rethrow AbortError.
      if (signal?.aborted && !controller.signal.aborted) {
        throw error;
      }
      throw new ApiClientError({
        status: 408,
        code: "REQUEST_TIMEOUT",
        message: "Request timed out while waiting for the backend API.",
      });
    }

    throw new ApiClientError({
      status: 0,
      code: "NETWORK_ERROR",
      message:
        error instanceof Error
          ? `Unable to reach backend API (${error.message}).`
          : "Unable to reach backend API.",
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
