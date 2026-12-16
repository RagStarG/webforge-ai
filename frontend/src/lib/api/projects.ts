import { apiRequest } from "@/lib/api/client";
import type {
  Project,
  ProjectCreateInput,
  ProjectListResponse,
  ProjectUpdateInput,
} from "@/types/project";

export function listProjects(signal?: AbortSignal): Promise<ProjectListResponse> {
  return apiRequest<ProjectListResponse>("/api/v1/projects", {
    method: "GET",
    signal,
  });
}

export function getProject(
  projectId: string,
  signal?: AbortSignal,
): Promise<Project> {
  return apiRequest<Project>(`/api/v1/projects/${encodeURIComponent(projectId)}`, {
    method: "GET",
    signal,
  });
}

export function createProject(input: ProjectCreateInput): Promise<Project> {
  return apiRequest<Project>("/api/v1/projects", {
    method: "POST",
    body: input,
  });
}

export function updateProject(
  projectId: string,
  input: ProjectUpdateInput,
): Promise<Project> {
  return apiRequest<Project>(`/api/v1/projects/${encodeURIComponent(projectId)}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteProject(projectId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/projects/${encodeURIComponent(projectId)}`, {
    method: "DELETE",
  });
}
