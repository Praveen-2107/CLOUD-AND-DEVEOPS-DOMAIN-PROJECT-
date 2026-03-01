"""Pydantic schemas for request/response validation."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Dataset
# ---------------------------------------------------------------------------


class DatasetUploadResponse(BaseModel):
    """Returned after a successful dataset upload."""

    dataset_id: int
    filename: str
    n_rows: int
    n_features: int
    label_column: Optional[str]
    message: str


class DatasetProfile(BaseModel):
    """Data profiling report for an uploaded dataset."""

    dataset_id: int
    n_rows: int
    n_features: int
    missing_value_pct: float
    class_imbalance_ratio: float
    feature_stats: Dict[str, Any]
    data_types: Dict[str, str]
    label_distribution: Optional[Dict[str, int]]


# ---------------------------------------------------------------------------
# Detection
# ---------------------------------------------------------------------------


class SuspiciousSample(BaseModel):
    """A single suspicious/anomalous data point."""

    row_index: int
    anomaly_score: float
    label_issue: bool
    influence_score: float
    reason: str


class DetectionResult(BaseModel):
    """Full output of the poisoning detection engine."""

    dataset_id: int
    risk_score: float = Field(ge=0, le=100)
    risk_level: str  # LOW | MEDIUM | HIGH
    anomaly_rate: float
    label_error_rate: float
    generalization_gap: float
    loss_variance: float
    influence_skew: float
    distribution_shift: float
    n_suspicious: int
    suspicious_samples: List[SuspiciousSample]
    train_accuracy: float
    val_accuracy: float
    anomaly_distribution: List[float]
    loss_distribution: List[float]
    risk_trend: List[float]
    analyzed_at: datetime


# ---------------------------------------------------------------------------
# Purification
# ---------------------------------------------------------------------------


class PurificationResult(BaseModel):
    """Result of a purification operation."""

    dataset_id: int
    original_rows: int
    purified_rows: int
    removed_rows: int
    recovery_rate: float
    output_filename: str
    message: str


# ---------------------------------------------------------------------------
# Audit
# ---------------------------------------------------------------------------


class AuditLogEntry(BaseModel):
    """Single audit log entry."""

    id: int
    dataset_id: Optional[int]
    action: str
    detail: Optional[str]
    risk_score: Optional[float]
    threat_level: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------


class DashboardStats(BaseModel):
    """Aggregated stats for the dashboard overview."""

    datasets_analyzed: int
    threats_neutralized: int
    datasets_purified: int
    average_recovery_rate: float
    data_poisoning_pct: float
    backdoor_attacks_pct: float
    adversarial_inputs_pct: float
    model_integrity_pct: float
    recent_activity: List[AuditLogEntry]
