import { apiRequest } from "@/lib/api/client";
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  AIProviderName,
  AIProvidersResponse,
  UserApiKeyStatus,
} from "@/types/ai";

export function fetchAIProviders(
  signal?: AbortSignal,
): Promise<AIProvidersResponse> {
  return apiRequest<AIProvidersResponse>("/api/v1/ai/providers", {
    method: "GET",
    includeAuth: true,
    signal,
  });
}

export function saveUserApiKey(
  provider: AIProviderName,
  apiKey: string,
): Promise<UserApiKeyStatus> {
  return apiRequest<UserApiKeyStatus>("/api/v1/ai/keys", {
    method: "POST",
    body: { provider, api_key: apiKey },
  });
}

export function deleteUserApiKey(
  provider: AIProviderName,
): Promise<UserApiKeyStatus> {
  return apiRequest<UserApiKeyStatus>(
    `/api/v1/ai/keys/${encodeURIComponent(provider)}`,
    {
      method: "DELETE",
    },
  );
}

export function generateWithAI(
  payload: AIGenerateRequest,
): Promise<AIGenerateResponse> {
  return apiRequest<AIGenerateResponse>("/api/v1/ai/generate", {
    method: "POST",
    body: payload,
    timeoutMs: 60000,
  });
}
