"""Dashboard aggregation router."""

import logging

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import AnalysisRecord, AuditLog, DatasetRecord, PurificationRecord, get_db
from app.models.schemas import AuditLogEntry, DashboardStats

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/dashboard/stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)) -> DashboardStats:
    """Return aggregated statistics for the main dashboard."""
    datasets_analyzed = db.query(func.count(AnalysisRecord.id)).scalar() or 0
    datasets_purified = db.query(func.count(PurificationRecord.id)).scalar() or 0

    threats_neutralized = (
        db.query(func.count(AnalysisRecord.id))
        .filter(AnalysisRecord.risk_level.in_(["MEDIUM", "HIGH"]))
        .scalar()
        or 0
    )

    avg_recovery = (
        db.query(func.avg(PurificationRecord.recovery_rate)).scalar() or 0.0
    )

    # Compute threat distribution from analyses
    analyses = db.query(AnalysisRecord).all()
    if analyses:
        avg_anomaly = sum(a.anomaly_rate or 0 for a in analyses) / len(analyses)
        avg_label_err = sum(a.label_error_rate or 0 for a in analyses) / len(analyses)
        avg_dist_shift = sum(a.distribution_shift or 0 for a in analyses) / len(analyses)
        avg_gen_gap = sum(a.generalization_gap or 0 for a in analyses) / len(analyses)
    else:
        avg_anomaly = avg_label_err = avg_dist_shift = avg_gen_gap = 0.0

    recent_logs = (
        db.query(AuditLog).order_by(AuditLog.id.desc()).limit(10).all()
    )

    return DashboardStats(
        datasets_analyzed=datasets_analyzed,
        threats_neutralized=threats_neutralized,
        datasets_purified=datasets_purified,
        average_recovery_rate=round(float(avg_recovery), 2),
        data_poisoning_pct=round(avg_anomaly * 100, 1),
        backdoor_attacks_pct=round(avg_label_err * 100, 1),
        adversarial_inputs_pct=round(avg_dist_shift * 100, 1),
        model_integrity_pct=round(max(0.0, 100.0 - avg_gen_gap * 100), 1),
        recent_activity=[AuditLogEntry.model_validate(log) for log in recent_logs],
    )
