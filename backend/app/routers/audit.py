"""Audit log router."""

import logging
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import AuditLog, get_db
from app.models.schemas import AuditLogEntry

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/audit-logs", response_model=List[AuditLogEntry])
def get_audit_logs(
    limit: int = 100,
    db: Session = Depends(get_db),
) -> List[AuditLogEntry]:
    """Return the most recent audit log entries."""
    logs = (
        db.query(AuditLog)
        .order_by(AuditLog.id.desc())
        .limit(limit)
        .all()
    )
    return [AuditLogEntry.model_validate(log) for log in logs]
