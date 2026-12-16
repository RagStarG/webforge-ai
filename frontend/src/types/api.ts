export type ServiceConnectionStatus = "connected" | "disconnected" | "unconfigured";

export interface ApiErrorDetail {
  readonly field?: string;
  readonly issue: string;
}

export interface ApiErrorResponse {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: readonly ApiErrorDetail[];
  };
}

export interface DatabaseHealth {
  readonly status: ServiceConnectionStatus;
  readonly dialect: string;
  readonly latency_ms: number | null;
  readonly detail: string | null;
}

export interface AIProviderSummary {
  readonly provider: "anthropic" | "gemini" | "openai";
  readonly display_name: string;
  readonly configured: boolean;
  readonly default_model: string;
}

export interface SystemHealthResponse {
  readonly status: "ok" | "degraded";
  readonly service: string;
  readonly version: string;
  readonly environment: string;
  readonly timestamp: string;
  readonly database: DatabaseHealth;
  readonly ai_providers: readonly AIProviderSummary[];
}
