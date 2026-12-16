from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.security import (
    AuthenticatedUser,
    _decode_supabase_jwt,
    bearer_scheme,
    get_current_user,
)
from app.db.session import get_db
from app.schemas.catalog import (
    ComponentCreate,
    ComponentListResponse,
    ComponentRead,
)
from app.services import catalog_service

router = APIRouter(prefix="/components", tags=["components"])


def _optional_user_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> str | None:
    if credentials is None or not credentials.credentials:
        return None
    try:
        payload = _decode_supabase_jwt(credentials.credentials, settings)
        sub = payload.get("sub")
        return sub if isinstance(sub, str) else None
    except Exception:
        return None


@router.get("", response_model=ComponentListResponse)
def list_components(
    category: str | None = Query(default=None),
    q: str | None = Query(default=None),
    owner_id: str | None = Depends(_optional_user_id),
    db: Session = Depends(get_db),
) -> ComponentListResponse:
    """List built-in WebForge UI components and the signed-in user's saved components."""
    items, total = catalog_service.list_components(
        db, owner_id=owner_id, category=category, query=q
    )
    return ComponentListResponse(
        items=[ComponentRead.model_validate(item) for item in items],
        total=total,
    )


@router.post("", response_model=ComponentRead, status_code=status.HTTP_201_CREATED)
def create_component(
    payload: ComponentCreate,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ComponentRead:
    """Save a reusable UI component to PostgreSQL."""
    comp = catalog_service.create_user_component(db, current_user.user_id, payload)
    return ComponentRead.model_validate(comp)


@router.delete("/{component_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_component(
    component_id: UUID,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    """Delete a user-created reusable component."""
    catalog_service.delete_user_component(db, component_id, current_user.user_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
