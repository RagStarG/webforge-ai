from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_db
from app.schemas.catalog import UsageAnalyticsResponse
from app.services import catalog_service

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/usage", response_model=UsageAnalyticsResponse)
def read_usage_analytics(
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UsageAnalyticsResponse:
    """Return real per-provider AI token and generation run analytics."""
    return catalog_service.get_usage_analytics(db, current_user.user_id)
