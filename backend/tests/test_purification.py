"""Tests for the purification service."""

from pathlib import Path

import pandas as pd
import pytest

from app.services.purification import purify_dataset


def test_purification_reduces_row_count(sample_df: pd.DataFrame, tmp_path: Path) -> None:
    """Purification should produce a dataset with fewer rows than the original."""
    output = tmp_path / "purified.csv"
    result = purify_dataset(sample_df, "label", output, anomaly_rate=0.05)
    assert result["purified_rows"] < result["original_rows"]


def test_purification_creates_output_file(sample_df: pd.DataFrame, tmp_path: Path) -> None:
    """Output CSV must be created on disk."""
    output = tmp_path / "purified.csv"
    purify_dataset(sample_df, "label", output, anomaly_rate=0.05)
    assert output.exists()


def test_purification_output_is_valid_csv(sample_df: pd.DataFrame, tmp_path: Path) -> None:
    """Purified CSV should be parseable with the same columns."""
    output = tmp_path / "purified.csv"
    purify_dataset(sample_df, "label", output, anomaly_rate=0.05)
    df_out = pd.read_csv(output)
    assert set(sample_df.columns) == set(df_out.columns)


def test_recovery_rate_in_range(sample_df: pd.DataFrame, tmp_path: Path) -> None:
    """Recovery rate must be in (0, 100]."""
    output = tmp_path / "purified.csv"
    result = purify_dataset(sample_df, "label", output, anomaly_rate=0.05)
    assert 0 < result["recovery_rate"] <= 100.0


def test_removed_plus_purified_equals_original(sample_df: pd.DataFrame, tmp_path: Path) -> None:
    """removed_rows + purified_rows should equal original_rows."""
    output = tmp_path / "purified.csv"
    result = purify_dataset(sample_df, "label", output, anomaly_rate=0.05)
    assert result["removed_rows"] + result["purified_rows"] == result["original_rows"]
