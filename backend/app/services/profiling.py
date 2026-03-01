"""Data profiling service."""

from __future__ import annotations

from typing import Any, Dict, Optional

import numpy as np
import pandas as pd


def profile_dataset(
    df: pd.DataFrame,
    dataset_id: int,
    label_column: Optional[str],
) -> Dict[str, Any]:
    """Generate a comprehensive data profile for the given dataframe.

    Args:
        df: Input dataframe.
        dataset_id: ID of the persisted dataset record.
        label_column: Name of the target/label column (or None).

    Returns:
        Dictionary containing profiling metrics.
    """
    n_rows, n_features = df.shape
    missing_value_pct = float(df.isnull().mean().mean()) * 100

    # Data type mapping
    data_types: Dict[str, str] = {col: str(dtype) for col, dtype in df.dtypes.items()}

    # Feature statistics (numeric only)
    numeric_df = df.select_dtypes(include=[np.number])
    feature_stats: Dict[str, Any] = {}
    for col in numeric_df.columns:
        col_data = numeric_df[col].dropna()
        feature_stats[col] = {
            "mean": round(float(col_data.mean()), 4) if len(col_data) else None,
            "std": round(float(col_data.std()), 4) if len(col_data) else None,
            "min": round(float(col_data.min()), 4) if len(col_data) else None,
            "max": round(float(col_data.max()), 4) if len(col_data) else None,
            "missing_pct": round(float(df[col].isnull().mean()) * 100, 2),
        }

    # Class imbalance
    label_distribution: Optional[Dict[str, int]] = None
    class_imbalance_ratio = 1.0
    if label_column and label_column in df.columns:
        counts = df[label_column].value_counts()
        label_distribution = {str(k): int(v) for k, v in counts.items()}
        if len(counts) >= 2:
            class_imbalance_ratio = round(float(counts.iloc[0] / counts.iloc[-1]), 4)

    return {
        "dataset_id": dataset_id,
        "n_rows": n_rows,
        "n_features": n_features,
        "missing_value_pct": round(missing_value_pct, 2),
        "class_imbalance_ratio": class_imbalance_ratio,
        "feature_stats": feature_stats,
        "data_types": data_types,
        "label_distribution": label_distribution,
    }
