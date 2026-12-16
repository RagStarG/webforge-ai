import logging
import time
from collections.abc import Generator
from typing import Literal

from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings
from app.core.exceptions import DatabaseUnavailableError
from app.db.base import Base

logger = logging.getLogger(__name__)


def _build_engine() -> Engine:
    settings = get_settings()
    is_postgres = settings.database_url.startswith("postgresql")

    engine_kwargs: dict[str, object] = {
        "pool_pre_ping": True,
        "echo": settings.db_echo,
    }

    if is_postgres:
        engine_kwargs["pool_size"] = settings.db_pool_size
        engine_kwargs["max_overflow"] = settings.db_max_overflow
        engine_kwargs["connect_args"] = {"connect_timeout": 2}

    return create_engine(settings.database_url, **engine_kwargs)


engine: Engine = _build_engine()
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)


def init_db() -> bool:
    """Create database tables and seed starter catalog if PostgreSQL is reachable."""
    try:
        # Import models so SQLAlchemy registers metadata before create_all.
        from app.db import models  # noqa: F401
        from app.services.catalog_service import seed_catalog_if_empty

        Base.metadata.create_all(bind=engine)
        with SessionLocal() as db:
            seed_catalog_if_empty(db)
        return True
    except SQLAlchemyError as exc:
        logger.warning("Database initialization skipped (PostgreSQL unreachable): %s", exc)
        return False


def get_db() -> Generator[Session, None, None]:
    """Yield a SQLAlchemy session and map connection errors to 503 responses."""
    db = SessionLocal()
    try:
        yield db
    except SQLAlchemyError as exc:
        db.rollback()
        raise DatabaseUnavailableError() from exc
    finally:
        db.close()


def check_db_connection() -> tuple[
    Literal["connected", "disconnected"],
    str,
    float | None,
    str | None,
]:
    """Probe database connectivity and return (status, dialect, latency_ms, detail)."""
    dialect = engine.dialect.name
    start = time.perf_counter()
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        latency_ms = (time.perf_counter() - start) * 1000.0
        return ("connected", dialect, round(latency_ms, 2), None)
    except SQLAlchemyError as exc:
        detail = str(exc.__cause__ or exc).splitlines()[0][:200]
        return ("disconnected", dialect, None, detail)
