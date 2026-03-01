"""Tests for the poisoning detection pipeline."""

import numpy as np
import pandas as pd
import pytest

from app.services.detection import (
    _zscore_anomalies,
    run_detection_pipeline,
)


def test_detection_pipeline_returns_required_keys(sample_df: pd.DataFrame) -> None:
    """run_detection_pipeline must return all expected keys."""
    result = run_detection_pipeline(sample_df, "label")
    required_keys = {
        "anomaly_rate",
        "label_error_rate",
        "generalization_gap",
        "loss_variance",
        "influence_skew",
        "distribution_shift",
        "n_suspicious",
        "suspicious_samples",
        "train_accuracy",
        "val_accuracy",
        "anomaly_distribution",
        "loss_distribution",
        "risk_trend",
    }
    assert required_keys.issubset(result.keys())


def test_anomaly_rate_is_fraction(sample_df: pd.DataFrame) -> None:
    """Anomaly rate must be in [0, 1]."""
    result = run_detection_pipeline(sample_df, "label")
    assert 0.0 <= result["anomaly_rate"] <= 1.0


def test_detection_detects_injected_anomalies(sample_df: pd.DataFrame) -> None:
    """The pipeline should flag at least some of the 5 injected anomaly rows."""
    result = run_detection_pipeline(sample_df, "label")
    # We injected 5 anomalies in rows 90-94; at least one should be caught
    anomalous_indices = {s.row_index for s in result["suspicious_samples"]}
    injected = set(range(90, 95))
    assert len(anomalous_indices & injected) > 0


def test_zscore_anomalies_detects_outliers() -> None:
    """_zscore_anomalies should flag the extreme outlier row."""
    # Use enough normal samples so the outlier's z-score is clearly above threshold
    rng = np.random.default_rng(0)
    normal = rng.normal(0, 0.1, (50, 2))
    outlier = np.array([[50, 50]])
    X = np.vstack([normal, outlier])
    mask = _zscore_anomalies(X, threshold=3.0)
    assert mask[-1]  # last row (the extreme outlier) must be flagged


def test_detection_without_label(sample_df: pd.DataFrame) -> None:
    """Detection pipeline should work even when no label column is provided."""
    df_no_label = sample_df.drop(columns=["label"])
    result = run_detection_pipeline(df_no_label, None)
    assert result["label_error_rate"] == 0.0
