import type { Project } from "@/types/project";

export interface RecentActivityItem {
  readonly id: string;
  readonly kind: string;
  readonly title: string;
  readonly provider: string;
  readonly model: string;
  readonly latency_ms: number;
  readonly created_at: string;
}

export interface DeploymentSummary {
  readonly configured: boolean;
  readonly active_deployments: number;
  readonly detail: string;
}

export interface DashboardSummaryResponse {
  readonly total_projects: number;
  readonly active_projects: number;
  readonly ai_generations_count: intOrNumber;
  readonly total_tokens_used: number;
  readonly recent_projects: readonly Project[];
  readonly recent_activity: readonly RecentActivityItem[];
  readonly deployment_status: DeploymentSummary;
}

type intOrNumber = number;
