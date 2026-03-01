"""Risk scoring service – computes composite threat score from detection metrics."""

from __future__ import annotations

import logging

from app.config import settings

logger = logging.getLogger(__name__)


def compute_risk_score(
    anomaly_rate: float,
    label_error_rate: float,
    generalization_gap: float,
    loss_variance: float,
    influence_skew: float,
    distribution_shift: float,
) -> tuple[float, str]:
    """Compute a composite 0-100 risk score and classify into LOW/MEDIUM/HIGH.

    Formula:
        risk = 0.20 * anomaly_rate
             + 0.20 * label_error_rate
             + 0.15 * generalization_gap
             + 0.15 * loss_variance
             + 0.15 * influence_skew
             + 0.15 * distribution_shift

    Each component is expected to be in [0, 1] prior to weighting.

    Args:
        anomaly_rate: Fraction of samples flagged as anomalous.
        label_error_rate: Fraction of samples with suspected label errors.
        generalization_gap: train_acc - val_acc (higher → more overfit / poisoned).
        loss_variance: Variance of per-sample training losses.
        influence_skew: Coefficient of variation of influence scores.
        distribution_shift: Normalised Wasserstein-based distribution shift value.

    Returns:
        Tuple of (risk_score in [0,100], risk_level string).
    """
    raw = (
        settings.weight_anomaly_rate * _clamp(anomaly_rate)
        + settings.weight_label_error_rate * _clamp(label_error_rate)
        + settings.weight_generalization_gap * _clamp(generalization_gap)
        + settings.weight_loss_variance * _clamp(loss_variance)
        + settings.weight_influence_skew * _clamp(influence_skew)
        + settings.weight_distribution_shift * _clamp(distribution_shift)
    )

    score = round(float(raw * 100), 2)

    if score >= settings.risk_high_threshold:
        level = "HIGH"
    elif score >= settings.risk_medium_threshold:
        level = "MEDIUM"
    else:
        level = "LOW"

    logger.info(
        "Risk score: %.2f (%s) | anomaly=%.3f label_err=%.3f gen_gap=%.3f "
        "loss_var=%.3f inf_skew=%.3f dist_shift=%.3f",
        score,
        level,
        anomaly_rate,
        label_error_rate,
        generalization_gap,
        loss_variance,
        influence_skew,
        distribution_shift,
    )

    return score, level


def _clamp(value: float, lo: float = 0.0, hi: float = 1.0) -> float:
    """Clamp a value to [lo, hi]."""
    return max(lo, min(hi, float(value)))
