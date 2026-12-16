import { apiRequest } from "@/lib/api/client";
import type { DashboardSummaryResponse } from "@/types/dashboard";

export function fetchDashboardSummary(
  signal?: AbortSignal,
): Promise<DashboardSummaryResponse> {
  return apiRequest<DashboardSummaryResponse>("/api/v1/dashboard/summary", {
    method: "GET",
    signal,
  });
}
