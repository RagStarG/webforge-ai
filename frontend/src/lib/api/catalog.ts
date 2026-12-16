import { apiRequest } from "@/lib/api/client";
import type {
  ComponentCreateInput,
  ComponentListResponse,
  ReusableComponentItem,
  TemplateListResponse,
  UsageAnalyticsResponse,
} from "@/types/catalog";
import type { Project } from "@/types/project";

export function fetchTemplates(
  params?: { category?: string; q?: string },
  signal?: AbortSignal,
): Promise<TemplateListResponse> {
  const search = new URLSearchParams();
  if (params?.category && params.category !== "All") {
    search.set("category", params.category);
  }
  if (params?.q?.trim()) {
    search.set("q", params.q.trim());
  }
  const suffix = search.toString() ? `?${search.toString()}` : "";
  return apiRequest<TemplateListResponse>(`/api/v1/templates${suffix}`, {
    method: "GET",
    includeAuth: false,
    signal,
  });
}

export function createProjectFromTemplate(templateId: string): Promise<Project> {
  return apiRequest<Project>(
    `/api/v1/templates/${encodeURIComponent(templateId)}/use`,
    {
      method: "POST",
    },
  );
}

export function fetchComponents(
  params?: { category?: string; q?: string },
  signal?: AbortSignal,
): Promise<ComponentListResponse> {
  const search = new URLSearchParams();
  if (params?.category && params.category !== "All") {
    search.set("category", params.category);
  }
  if (params?.q?.trim()) {
    search.set("q", params.q.trim());
  }
  const suffix = search.toString() ? `?${search.toString()}` : "";
  return apiRequest<ComponentListResponse>(`/api/v1/components${suffix}`, {
    method: "GET",
    signal,
  });
}

export function createComponent(
  payload: ComponentCreateInput,
): Promise<ReusableComponentItem> {
  return apiRequest<ReusableComponentItem>("/api/v1/components", {
    method: "POST",
    body: payload,
  });
}

export function deleteComponent(componentId: string): Promise<void> {
  return apiRequest<void>(
    `/api/v1/components/${encodeURIComponent(componentId)}`,
    {
      method: "DELETE",
    },
  );
}

export function fetchUsageAnalytics(
  signal?: AbortSignal,
): Promise<UsageAnalyticsResponse> {
  return apiRequest<UsageAnalyticsResponse>("/api/v1/analytics/usage", {
    method: "GET",
    signal,
  });
}
