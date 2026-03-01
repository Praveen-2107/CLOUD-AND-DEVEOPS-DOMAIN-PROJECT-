"""Dataset purification service."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, Dict, Optional

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import LabelEncoder

from app.config import settings

logger = logging.getLogger(__name__)


def purify_dataset(
    df: pd.DataFrame,
    label_col: Optional[str],
    output_path: Path,
    anomaly_rate: float,
) -> Dict[str, Any]:
    """Remove the most anomalous/mislabelled samples and export a clean CSV.

    Strategy:
    1. Re-score every sample using Isolation Forest.
    2. Remove the top ``purification_top_pct`` most anomalous rows.
    3. Attempt Cleanlab label correction for remaining rows.
    4. Export cleaned dataframe to ``output_path``.

    Args:
        df: Original dataframe.
        label_col: Name of the label column (or None).
        output_path: Where to write the purified CSV.
        anomaly_rate: Detected anomaly rate (used to scale removal).

    Returns:
        Dictionary with purification metrics.
    """
    original_rows = len(df)
    remove_pct = settings.purification_top_pct + anomaly_rate * 0.5
    remove_pct = min(remove_pct, 0.40)  # safety cap

    # --- Feature matrix ---
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if label_col and label_col in numeric_cols:
        numeric_cols.remove(label_col)

    if not numeric_cols:
        # Nothing to score; just return as-is
        df.to_csv(output_path, index=False)
        return _result(original_rows, original_rows, output_path)

    X = df[numeric_cols].fillna(df[numeric_cols].median()).values

    # --- Anomaly scoring ---
    iso = IsolationForest(
        contamination=min(remove_pct, 0.45),
        random_state=settings.lgbm_random_state,
    )
    iso.fit(X)
    scores = -iso.score_samples(X)  # higher = more anomalous

    n_remove = max(1, int(original_rows * remove_pct))
    anomalous_indices = set(np.argsort(scores)[-n_remove:])

    # --- Label correction (best-effort) ---
    df_clean = df.copy()
    if label_col and label_col in df.columns:
        df_clean = _correct_labels(df_clean, X, label_col, anomalous_indices)

    # --- Remove anomalous rows ---
    keep_mask = [i not in anomalous_indices for i in range(original_rows)]
    df_purified = df_clean[keep_mask].reset_index(drop=True)

    df_purified.to_csv(output_path, index=False)
    logger.info("Purified dataset saved to %s (%d rows removed)", output_path, n_remove)

    return _result(original_rows, len(df_purified), output_path)


def _correct_labels(
    df: pd.DataFrame,
    X: np.ndarray,
    label_col: str,
    anomalous_indices: set,
) -> pd.DataFrame:
    """Replace labels for non-anomalous rows that have suspected label errors."""
    try:
        from cleanlab.filter import find_label_issues

        le = LabelEncoder()
        y = le.fit_transform(df[label_col].astype(str).fillna("UNKNOWN"))

        from app.services.detection import _get_pred_probs

        pred_probs = _get_pred_probs(X, y)
        if pred_probs is None:
            return df

        issue_indices = find_label_issues(
            labels=y,
            pred_probs=pred_probs,
            return_indices_ranked_by="self_confidence",
        )
        # Re-assign label to predicted class for non-anomalous label issues
        for idx in issue_indices:
            if idx not in anomalous_indices:
                df.at[idx, label_col] = le.inverse_transform([int(np.argmax(pred_probs[idx]))])[0]
    except Exception as exc:
        logger.warning("Label correction skipped: %s", exc)

    return df


def _result(original_rows: int, purified_rows: int, output_path: Path) -> Dict[str, Any]:
    """Build the purification result dictionary."""
    removed = original_rows - purified_rows
    recovery_rate = round((purified_rows / original_rows) * 100, 2) if original_rows else 100.0
    return {
        "original_rows": original_rows,
        "purified_rows": purified_rows,
        "removed_rows": removed,
        "recovery_rate": recovery_rate,
    }
