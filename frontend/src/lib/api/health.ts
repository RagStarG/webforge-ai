import { apiRequest } from "@/lib/api/client";
import type { SystemHealthResponse } from "@/types/api";

export function fetchSystemHealth(
  signal?: AbortSignal,
): Promise<SystemHealthResponse> {
  return apiRequest<SystemHealthResponse>("/api/v1/health", {
    method: "GET",
    includeAuth: false,
    signal,
  });
}
