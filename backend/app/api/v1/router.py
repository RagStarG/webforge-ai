from fastapi import APIRouter

from app.api.v1 import ai, analytics, components, dashboard, health, projects, templates

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(health.router)
api_v1_router.include_router(dashboard.router)
api_v1_router.include_router(projects.router)
api_v1_router.include_router(ai.router)
api_v1_router.include_router(templates.router)
api_v1_router.include_router(components.router)
api_v1_router.include_router(analytics.router)
