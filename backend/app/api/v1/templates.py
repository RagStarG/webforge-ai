from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.schemas.catalog import TemplateListResponse, TemplateRead
from app.schemas.project import ProjectRead
from app.services import catalog_service

router = APIRouter(prefix="/templates", tags=["templates"])


@router.get("", response_model=TemplateListResponse)
def list_templates(
    category: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> TemplateListResponse:
    """List free community and starter templates from PostgreSQL."""
    items, total = catalog_service.list_templates(db, category=category, query=q)
    return TemplateListResponse(
        items=[TemplateRead.model_validate(item) for item in items],
        total=total,
    )


@router.post(
    "/{template_id}/use",
    response_model=ProjectRead,
    status_code=status.HTTP_201_CREATED,
)
def use_template(
    template_id: UUID,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectRead:
    """Create a new PostgreSQL project pre-populated from a template."""
    project = catalog_service.create_project_from_template(
        db, template_id, current_user.user_id
    )
    return ProjectRead.model_validate(project)
