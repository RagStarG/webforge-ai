from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.db.models.generation import GenerationRun
from app.db.models.project import Project
from app.schemas.dashboard import (
    DashboardSummaryResponse,
    DeploymentSummary,
    RecentActivityItem,
)
from app.schemas.project import ProjectRead


def get_dashboard_summary(db: Session, owner_id: str) -> DashboardSummaryResponse:
    """Compute real PostgreSQL metrics and recent activity for the dashboard."""
    total_projects = int(
        db.scalar(select(func.count(Project.id)).where(Project.owner_id == owner_id))
        or 0
    )
    active_projects = int(
        db.scalar(
            select(func.count(Project.id)).where(
                Project.owner_id == owner_id, Project.status != "archived"
            )
        )
        or 0
    )

    ai_generations_count = int(
        db.scalar(
            select(func.count(GenerationRun.id)).where(
                GenerationRun.owner_id == owner_id
            )
        )
        or 0
    )

    total_input = int(
        db.scalar(
            select(func.coalesce(func.sum(GenerationRun.input_tokens), 0)).where(
                GenerationRun.owner_id == owner_id
            )
        )
        or 0
    )
    total_output = int(
        db.scalar(
            select(func.coalesce(func.sum(GenerationRun.output_tokens), 0)).where(
                GenerationRun.owner_id == owner_id
            )
        )
        or 0
    )

    recent_project_rows = list(
        db.scalars(
            select(Project)
            .options(selectinload(Project.files))
            .where(Project.owner_id == owner_id)
            .order_by(Project.updated_at.desc())
            .limit(5)
        ).all()
    )

    recent_run_rows = list(
        db.scalars(
            select(GenerationRun)
            .where(GenerationRun.owner_id == owner_id)
            .order_by(GenerationRun.created_at.desc())
            .limit(8)
        ).all()
    )

    recent_activity = [
        RecentActivityItem(
            id=run.id,
            kind="ai_generation",
            title=f"Generated with {run.provider} ({run.model})",
            provider=run.provider,
            model=run.model,
            latency_ms=run.latency_ms,
            created_at=run.created_at,
        )
        for run in recent_run_rows
    ]

    return DashboardSummaryResponse(
        total_projects=total_projects,
        active_projects=active_projects,
        ai_generations_count=ai_generations_count,
        total_tokens_used=total_input + total_output,
        recent_projects=[ProjectRead.model_validate(p) for p in recent_project_rows],
        recent_activity=recent_activity,
        deployment_status=DeploymentSummary(
            configured=False,
            active_deployments=0,
            detail="Deployment providers (Vercel / AWS) will be enabled in Stage 11.",
        ),
    )
