"""Database setup using SQLAlchemy + SQLite."""

import logging
from datetime import datetime
from typing import Generator

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    Integer,
    String,
    Text,
    create_engine,
)
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

logger = logging.getLogger(__name__)

engine = create_engine(
    f"sqlite:///{settings.db_path}",
    connect_args={"check_same_thread": False},
    echo=settings.debug,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base class for all ORM models."""


# ---------------------------------------------------------------------------
# ORM Models
# ---------------------------------------------------------------------------


class DatasetRecord(Base):
    """Represents an uploaded dataset."""

    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(256), nullable=False)
    label_column = Column(String(128), nullable=True)
    n_rows = Column(Integer, nullable=True)
    n_features = Column(Integer, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    file_path = Column(String(512), nullable=False)


class AnalysisRecord(Base):
    """Stores the analysis/risk result for a dataset."""

    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, nullable=False, index=True)
    risk_score = Column(Float, nullable=True)
    risk_level = Column(String(16), nullable=True)
    anomaly_rate = Column(Float, nullable=True)
    label_error_rate = Column(Float, nullable=True)
    generalization_gap = Column(Float, nullable=True)
    loss_variance = Column(Float, nullable=True)
    influence_skew = Column(Float, nullable=True)
    distribution_shift = Column(Float, nullable=True)
    n_suspicious = Column(Integer, nullable=True)
    summary_json = Column(Text, nullable=True)
    analyzed_at = Column(DateTime, default=datetime.utcnow)


class AuditLog(Base):
    """Audit trail for all platform actions."""

    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, nullable=True, index=True)
    action = Column(String(128), nullable=False)
    detail = Column(Text, nullable=True)
    risk_score = Column(Float, nullable=True)
    threat_level = Column(String(16), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class PurificationRecord(Base):
    """Tracks dataset purification operations."""

    __tablename__ = "purifications"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, nullable=False, index=True)
    original_rows = Column(Integer, nullable=True)
    purified_rows = Column(Integer, nullable=True)
    removed_rows = Column(Integer, nullable=True)
    recovery_rate = Column(Float, nullable=True)
    output_path = Column(String(512), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


def init_db() -> None:
    """Create all tables."""
    Base.metadata.create_all(bind=engine)
    logger.info("Database initialised at %s", settings.db_path)


def get_db() -> Generator[Session, None, None]:
    """Dependency injection for DB sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
