export type AIProviderName =
  | "anthropic"
  | "gemini"
  | "openai"
  | "groq"
  | "nvidia"
  | "kimi"
  | "deepseek"
  | "openrouter";

export interface AIProviderInfo {
  readonly provider: AIProviderName;
  readonly display_name: string;
  readonly configured: boolean;
  readonly default_model: string;
  readonly available_models: readonly string[];
  readonly key_source?: "user" | "env" | null;
  readonly masked_key?: string | null;
  readonly docs_url?: string;
}

export interface AIProvidersResponse {
  readonly default_provider: AIProviderName;
  readonly providers: readonly AIProviderInfo[];
}

export interface UserApiKeyStatus {
  readonly provider: AIProviderName;
  readonly configured: boolean;
  readonly masked_key: string | null;
}

export interface AIGenerateRequest {
  readonly prompt: string;
  readonly provider?: AIProviderName;
  readonly model?: string;
  readonly system_prompt?: string;
  readonly temperature?: number;
  readonly max_tokens?: number;
}

export interface AIGenerateResponse {
  readonly provider: AIProviderName;
  readonly model: string;
  readonly content: string;
  readonly usage: {
    readonly input_tokens: number | null;
    readonly output_tokens: number | null;
    readonly total_tokens: number | null;
  };
  readonly latency_ms: number;
}
