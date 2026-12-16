from datetime import datetime
from typing import Literal

from pydantic import BaseModel


from app.schemas.ai import AIProviderName


class DatabaseHealth(BaseModel):
    status: Literal["connected", "disconnected", "unconfigured"]
    dialect: str
    latency_ms: float | None = None
    detail: str | None = None


class AIProviderSummary(BaseModel):
    provider: AIProviderName
    display_name: str
    configured: bool
    default_model: str


class SystemHealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    service: str
    version: str
    environment: str
    timestamp: datetime
    database: DatabaseHealth
    ai_providers: list[AIProviderSummary]
