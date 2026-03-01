"""Purification router – removes poisoned samples and exports clean dataset."""

import logging
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config import settings
from app.database import AnalysisRecord, AuditLog, DatasetRecord, PurificationRecord, get_db
from app.models.schemas import PurificationResult
from app.services.purification import purify_dataset

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/purify/{dataset_id}", response_model=PurificationResult)
def purify(dataset_id: int, db: Session = Depends(get_db)) -> PurificationResult:
    """Purify a dataset by removing the most anomalous/mislabelled samples.

    Requires that detection has already been run on the dataset.
    Returns metadata and a download link for the cleaned CSV.
    """
    record = db.query(DatasetRecord).filter(DatasetRecord.id == dataset_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Dataset not found.")

    analysis = (
        db.query(AnalysisRecord)
        .filter(AnalysisRecord.dataset_id == dataset_id)
        .order_by(AnalysisRecord.id.desc())
        .first()
    )
    if not analysis:
        raise HTTPException(
            status_code=400,
            detail="Run detection first before purification.",
        )

    path = Path(record.file_path)
    df = pd.read_csv(path) if path.suffix == ".csv" else pd.read_excel(path)

    output_path = settings.data_dir / f"purified_{path.name}"
    result = purify_dataset(df, record.label_column, output_path, analysis.anomaly_rate)

    purif_rec = PurificationRecord(
        dataset_id=dataset_id,
        original_rows=result["original_rows"],
        purified_rows=result["purified_rows"],
        removed_rows=result["removed_rows"],
        recovery_rate=result["recovery_rate"],
        output_path=str(output_path),
    )
    db.add(purif_rec)
    db.add(
        AuditLog(
            dataset_id=dataset_id,
            action="PURIFICATION",
            detail=f"Removed {result['removed_rows']} rows. Recovery rate {result['recovery_rate']:.1f}%",
            risk_score=analysis.risk_score,
            threat_level="PURIFIED",
        )
    )
    db.commit()

    return PurificationResult(
        dataset_id=dataset_id,
        original_rows=result["original_rows"],
        purified_rows=result["purified_rows"],
        removed_rows=result["removed_rows"],
        recovery_rate=result["recovery_rate"],
        output_filename=output_path.name,
        message="Dataset purified successfully. Download the clean CSV below.",
    )


@router.get("/purify/download/{filename}")
def download_purified(filename: str) -> FileResponse:
    """Download a previously purified dataset by filename."""
    path = settings.data_dir / filename
    if not path.exists() or not filename.startswith("purified_"):
        raise HTTPException(status_code=404, detail="Purified file not found.")
    return FileResponse(path=str(path), media_type="text/csv", filename=filename)
