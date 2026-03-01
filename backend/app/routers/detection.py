"""Detection router – triggers the full poisoning analysis pipeline."""

import json
import logging
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.database import AnalysisRecord, AuditLog, DatasetRecord, get_db
from app.models.schemas import DetectionResult
from app.services.detection import run_detection_pipeline
from app.services.risk_scoring import compute_risk_score

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/detect/{dataset_id}", response_model=DetectionResult)
def detect_poisoning(
    dataset_id: int,
    db: Session = Depends(get_db),
) -> DetectionResult:
    """Run the complete detection engine on a previously uploaded dataset.

    Steps:
    1. Load dataset from disk.
    2. Run anomaly detection, label integrity, training analysis,
       influence analysis, distribution shift.
    3. Compute composite risk score.
    4. Persist results and emit audit log.
    """
    record = db.query(DatasetRecord).filter(DatasetRecord.id == dataset_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Dataset not found.")

    path = Path(record.file_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Dataset file missing from disk.")

    try:
        df = pd.read_csv(path) if path.suffix == ".csv" else pd.read_excel(path)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Cannot read dataset: {exc}") from exc

    # Run detection
    try:
        detection_data = run_detection_pipeline(df, record.label_column)
    except Exception as exc:
        logger.exception("Detection pipeline failed for dataset %d", dataset_id)
        raise HTTPException(status_code=500, detail=f"Detection failed: {exc}") from exc

    # Risk score
    risk_score, risk_level = compute_risk_score(
        anomaly_rate=detection_data["anomaly_rate"],
        label_error_rate=detection_data["label_error_rate"],
        generalization_gap=detection_data["generalization_gap"],
        loss_variance=detection_data["loss_variance"],
        influence_skew=detection_data["influence_skew"],
        distribution_shift=detection_data["distribution_shift"],
    )

    # Persist
    analysis = AnalysisRecord(
        dataset_id=dataset_id,
        risk_score=risk_score,
        risk_level=risk_level,
        anomaly_rate=detection_data["anomaly_rate"],
        label_error_rate=detection_data["label_error_rate"],
        generalization_gap=detection_data["generalization_gap"],
        loss_variance=detection_data["loss_variance"],
        influence_skew=detection_data["influence_skew"],
        distribution_shift=detection_data["distribution_shift"],
        n_suspicious=detection_data["n_suspicious"],
        summary_json=json.dumps({"risk_score": risk_score, "risk_level": risk_level}),
    )
    db.add(analysis)
    db.add(
        AuditLog(
            dataset_id=dataset_id,
            action="DETECTION",
            detail=f"Risk score {risk_score:.1f} | Level: {risk_level} | {detection_data['n_suspicious']} suspicious samples",
            risk_score=risk_score,
            threat_level=risk_level,
        )
    )
    db.commit()

    from datetime import datetime

    return DetectionResult(
        dataset_id=dataset_id,
        risk_score=risk_score,
        risk_level=risk_level,
        anomaly_rate=detection_data["anomaly_rate"],
        label_error_rate=detection_data["label_error_rate"],
        generalization_gap=detection_data["generalization_gap"],
        loss_variance=detection_data["loss_variance"],
        influence_skew=detection_data["influence_skew"],
        distribution_shift=detection_data["distribution_shift"],
        n_suspicious=detection_data["n_suspicious"],
        suspicious_samples=detection_data["suspicious_samples"],
        train_accuracy=detection_data["train_accuracy"],
        val_accuracy=detection_data["val_accuracy"],
        anomaly_distribution=detection_data["anomaly_distribution"],
        loss_distribution=detection_data["loss_distribution"],
        risk_trend=detection_data["risk_trend"],
        analyzed_at=datetime.utcnow(),
    )


@router.get("/detect/results/{dataset_id}")
def get_detection_results(dataset_id: int, db: Session = Depends(get_db)) -> dict:
    """Retrieve the latest analysis result for a dataset."""
    analysis = (
        db.query(AnalysisRecord)
        .filter(AnalysisRecord.dataset_id == dataset_id)
        .order_by(AnalysisRecord.id.desc())
        .first()
    )
    if not analysis:
        raise HTTPException(status_code=404, detail="No analysis found for this dataset.")
    return {
        "dataset_id": dataset_id,
        "risk_score": analysis.risk_score,
        "risk_level": analysis.risk_level,
        "anomaly_rate": analysis.anomaly_rate,
        "label_error_rate": analysis.label_error_rate,
        "generalization_gap": analysis.generalization_gap,
        "n_suspicious": analysis.n_suspicious,
        "analyzed_at": analysis.analyzed_at.isoformat(),
    }
