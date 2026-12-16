export interface TemplateItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly category: string;
  readonly source: string;
  readonly source_url: string;
  readonly description: string;
  readonly framework: string;
  readonly tech_stack: readonly string[];
  readonly prompt_blueprint: string;
  readonly is_free: boolean;
  readonly created_at: string;
}

export interface TemplateListResponse {
  readonly items: readonly TemplateItem[];
  readonly total: number;
}

export interface ReusableComponentItem {
  readonly id: string;
  readonly owner_id: string | null;
  readonly slug: string;
  readonly name: string;
  readonly category: string;
  readonly source: string;
  readonly description: string;
  readonly code_preview: string;
  readonly dependencies: readonly string[];
  readonly created_at: string;
}

export interface ComponentListResponse {
  readonly items: readonly ReusableComponentItem[];
  readonly total: number;
}

export interface ComponentCreateInput {
  readonly name: string;
  readonly category: string;
  readonly description: string;
  readonly code_preview: string;
  readonly dependencies: readonly string[];
}

export interface ProviderUsageItem {
  readonly provider: string;
  readonly runs: number;
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly avg_latency_ms: number;
}

export interface UsageAnalyticsResponse {
  readonly total_runs: number;
  readonly total_input_tokens: number;
  readonly total_output_tokens: number;
  readonly by_provider: readonly ProviderUsageItem[];
}
