from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.db.session import check_db_connection
from app.schemas.common import DatabaseHealth, SystemHealthResponse
from app.services.ai.registry import AIProviderRegistry, get_ai_registry

router = APIRouter(prefix="/health", tags=["health"])


@router.get("", response_model=SystemHealthResponse)
def get_health(
    settings: Settings = Depends(get_settings),
    ai_registry: AIProviderRegistry = Depends(get_ai_registry),
) -> SystemHealthResponse:
    """Return live application, PostgreSQL database, and AI provider readiness."""
    db_status, dialect, latency_ms, detail = check_db_connection()
    overall_status = "ok" if db_status == "connected" else "degraded"

    return SystemHealthResponse(
        status=overall_status,
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        timestamp=datetime.now(timezone.utc),
        database=DatabaseHealth(
            status=db_status,
            dialect=dialect,
            latency_ms=latency_ms,
            detail=detail,
        ),
        ai_providers=ai_registry.list_summaries(),
    )
