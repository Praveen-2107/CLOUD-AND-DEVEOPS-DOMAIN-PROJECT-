"""Upload router – handles CSV/Excel dataset ingestion."""

import logging
import shutil
import uuid
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.config import settings
from app.database import AuditLog, DatasetRecord, get_db
from app.models.schemas import DatasetUploadResponse
from app.services.profiling import profile_dataset

logger = logging.getLogger(__name__)
router = APIRouter()

ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}


def _auto_detect_label(df: pd.DataFrame) -> str | None:
    """Guess the label column by common naming conventions."""
    candidates = ["label", "target", "class", "y", "output", "category"]
    for col in df.columns:
        if col.lower() in candidates:
            return col
    # Fall back to last column if it looks categorical
    last = df.columns[-1]
    if df[last].nunique() < 20:
        return last
    return None


@router.post("/upload-dataset", response_model=DatasetUploadResponse)
async def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> DatasetUploadResponse:
    """Validate, store and register an uploaded CSV or Excel dataset.

    Returns a unique dataset ID for subsequent analysis calls.
    """
    suffix = Path(file.filename or "upload").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Allow: {ALLOWED_EXTENSIONS}",
        )

    # Persist file
    uid = uuid.uuid4().hex[:8]
    dest = settings.data_dir / f"{uid}_{file.filename}"
    with dest.open("wb") as fh:
        shutil.copyfileobj(file.file, fh)

    # Load
    try:
        df = pd.read_csv(dest) if suffix == ".csv" else pd.read_excel(dest)
    except Exception as exc:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=f"Cannot parse file: {exc}") from exc

    if df.empty:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail="Uploaded file contains no data.")

    label_col = _auto_detect_label(df)
    n_rows, n_features = df.shape

    # Persist record
    record = DatasetRecord(
        filename=file.filename,
        label_column=label_col,
        n_rows=n_rows,
        n_features=n_features,
        file_path=str(dest),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    # Audit
    db.add(
        AuditLog(
            dataset_id=record.id,
            action="UPLOAD",
            detail=f"Uploaded {file.filename} ({n_rows} rows, {n_features} features)",
            threat_level="INFO",
        )
    )
    db.commit()

    logger.info("Dataset %d uploaded: %s", record.id, file.filename)

    return DatasetUploadResponse(
        dataset_id=record.id,
        filename=file.filename,
        n_rows=n_rows,
        n_features=n_features,
        label_column=label_col,
        message="Dataset uploaded and registered successfully.",
    )


@router.get("/profile/{dataset_id}")
def get_profile(dataset_id: int, db: Session = Depends(get_db)) -> dict:
    """Return a data profiling report for a stored dataset."""
    record = db.query(DatasetRecord).filter(DatasetRecord.id == dataset_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    df = _load_df(record)
    return profile_dataset(df, dataset_id, record.label_column)


def _load_df(record: DatasetRecord) -> pd.DataFrame:
    """Load a dataframe from a stored dataset record."""
    path = Path(record.file_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Stored file not found on disk.")
    return pd.read_csv(path) if path.suffix == ".csv" else pd.read_excel(path)
