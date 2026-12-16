from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.project import ProjectRead


class RecentActivityItem(BaseModel):
    id: UUID
    kind: str
    title: str
    provider: str
    model: str
    latency_ms: float
    created_at: datetime


class DeploymentSummary(BaseModel):
    configured: bool
    active_deployments: int
    detail: str


class DashboardSummaryResponse(BaseModel):
    total_projects: int
    active_projects: int
    ai_generations_count: int
    total_tokens_used: int
    recent_projects: list[ProjectRead]
    recent_activity: list[RecentActivityItem]
    deployment_status: DeploymentSummary
