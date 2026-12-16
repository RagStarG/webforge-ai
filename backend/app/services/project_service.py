from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import NotFoundError
from app.db.models.project import Project, ProjectFile
from app.schemas.project import ProjectCreate, ProjectUpdate


def list_user_projects(db: Session, owner_id: str) -> tuple[list[Project], int]:
    """Return all projects owned by the authenticated user ordered by updated_at desc."""
    stmt = (
        select(Project)
        .options(selectinload(Project.files))
        .where(Project.owner_id == owner_id)
        .order_by(Project.updated_at.desc())
    )
    items = list(db.scalars(stmt).all())
    total_stmt = select(func.count(Project.id)).where(Project.owner_id == owner_id)
    total = int(db.scalar(total_stmt) or 0)
    return items, total


def get_user_project(db: Session, project_id: UUID, owner_id: str) -> Project:
    """Fetch a single project belonging to owner_id or raise NotFoundError."""
    stmt = (
        select(Project)
        .options(selectinload(Project.files))
        .where(Project.id == project_id, Project.owner_id == owner_id)
    )
    project = db.scalar(stmt)
    if project is None:
        raise NotFoundError(f"Project {project_id} was not found.")
    return project


def create_user_project(
    db: Session, owner_id: str, payload: ProjectCreate
) -> Project:
    """Persist a new project (and optional initial files) for the authenticated user."""
    project = Project(
        owner_id=owner_id,
        name=payload.name,
        description=payload.description,
        prompt=payload.prompt,
        framework=payload.framework,
        status=payload.status,
    )
    for item in payload.initial_files:
        project.files.append(
            ProjectFile(
                path=item.path,
                content=item.content,
                language=item.language,
            )
        )
    db.add(project)
    db.commit()
    return get_user_project(db, project.id, owner_id)


def update_user_project(
    db: Session, project_id: UUID, owner_id: str, payload: ProjectUpdate
) -> Project:
    """Apply partial updates to an existing project owned by owner_id."""
    project = get_user_project(db, project_id, owner_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)
    return project


def delete_user_project(db: Session, project_id: UUID, owner_id: str) -> None:
    """Delete an existing project owned by owner_id."""
    project = get_user_project(db, project_id, owner_id)
    db.delete(project)
    db.commit()
