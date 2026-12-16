from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class TemplateRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    slug: str
    name: str
    category: str
    source: str
    source_url: str
    description: str
    framework: str
    tech_stack: list[str]
    prompt_blueprint: str
    is_free: bool
    created_at: datetime


class TemplateListResponse(BaseModel):
    items: list[TemplateRead]
    total: int


class ComponentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=140)
    category: str = Field(min_length=1, max_length=60)
    description: str = Field(min_length=1, max_length=2000)
    code_preview: str = Field(min_length=1, max_length=50000)
    dependencies: list[str] = Field(default_factory=list)


class ComponentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    owner_id: str | None
    slug: str
    name: str
    category: str
    source: str
    description: str
    code_preview: str
    dependencies: list[str]
    created_at: datetime


class ComponentListResponse(BaseModel):
    items: list[ComponentRead]
    total: int


class ProviderUsageItem(BaseModel):
    provider: str
    runs: int
    input_tokens: int
    output_tokens: int
    avg_latency_ms: float


class UsageAnalyticsResponse(BaseModel):
    total_runs: int
    total_input_tokens: int
    total_output_tokens: int
    by_provider: list[ProviderUsageItem]
