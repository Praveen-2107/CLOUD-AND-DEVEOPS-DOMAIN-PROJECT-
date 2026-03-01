"""Shared pytest fixtures."""

from pathlib import Path

import pandas as pd
import pytest


@pytest.fixture
def sample_df() -> pd.DataFrame:
    """Small classification dataset for testing."""
    import numpy as np

    rng = np.random.default_rng(42)
    n = 100
    X = rng.normal(0, 1, (n, 4))
    y = (X[:, 0] + X[:, 1] > 0).astype(int)
    # Inject 5 obvious anomalies
    X[90:95] *= 20
    df = pd.DataFrame(X, columns=["f1", "f2", "f3", "f4"])
    df["label"] = y
    return df


@pytest.fixture
def tmp_csv(tmp_path: Path, sample_df: pd.DataFrame) -> Path:
    """Write the sample df to a temporary CSV and return its path."""
    path = tmp_path / "test_dataset.csv"
    sample_df.to_csv(path, index=False)
    return path
