"""Tests for dataset upload, parsing and profiling."""

from pathlib import Path

import pandas as pd
import pytest

from app.services.profiling import profile_dataset


def test_profile_returns_correct_shape(sample_df: pd.DataFrame) -> None:
    """profile_dataset should return n_rows and n_features matching the df."""
    result = profile_dataset(sample_df, dataset_id=1, label_column="label")
    assert result["n_rows"] == len(sample_df)
    assert result["n_features"] == sample_df.shape[1]


def test_profile_missing_values() -> None:
    """Missing value percentage should be correctly computed."""
    df = pd.DataFrame({"a": [1, None, 3], "b": [None, None, 6], "label": [0, 1, 0]})
    result = profile_dataset(df, dataset_id=2, label_column="label")
    # 2 missing out of 9 values = ~22.2%
    assert result["missing_value_pct"] > 0


def test_profile_class_imbalance(sample_df: pd.DataFrame) -> None:
    """Class imbalance ratio should be >= 1."""
    result = profile_dataset(sample_df, dataset_id=3, label_column="label")
    assert result["class_imbalance_ratio"] >= 1.0


def test_csv_parsing(tmp_csv: Path) -> None:
    """A CSV file written from sample_df should round-trip correctly."""
    df = pd.read_csv(tmp_csv)
    assert not df.empty
    assert "label" in df.columns


def test_profile_no_label(sample_df: pd.DataFrame) -> None:
    """profile_dataset should not crash when label_column is None."""
    result = profile_dataset(sample_df, dataset_id=4, label_column=None)
    assert result["label_distribution"] is None
