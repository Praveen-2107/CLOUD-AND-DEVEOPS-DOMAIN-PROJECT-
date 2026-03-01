"""Tests for the risk scoring module."""

import pytest

from app.services.risk_scoring import compute_risk_score


@pytest.mark.parametrize(
    "kwargs,expected_level",
    [
        (
            dict(anomaly_rate=0.01, label_error_rate=0.01, generalization_gap=0.01,
                 loss_variance=0.01, influence_skew=0.01, distribution_shift=0.01),
            "LOW",
        ),
        (
            dict(anomaly_rate=1.0, label_error_rate=1.0, generalization_gap=1.0,
                 loss_variance=1.0, influence_skew=1.0, distribution_shift=1.0),
            "HIGH",
        ),
    ],
)
def test_risk_level_classification(kwargs: dict, expected_level: str) -> None:
    """Risk level should be classified correctly based on component values."""
    score, level = compute_risk_score(**kwargs)
    assert level == expected_level


def test_risk_score_in_range() -> None:
    """Risk score must always be in [0, 100]."""
    score, _ = compute_risk_score(
        anomaly_rate=0.5,
        label_error_rate=0.5,
        generalization_gap=0.5,
        loss_variance=0.5,
        influence_skew=0.5,
        distribution_shift=0.5,
    )
    assert 0.0 <= score <= 100.0


def test_zero_inputs_give_low_score() -> None:
    """All-zero inputs should produce a LOW risk score near 0."""
    score, level = compute_risk_score(0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
    assert score == 0.0
    assert level == "LOW"


def test_clamping_oversized_inputs() -> None:
    """Inputs > 1.0 should be clamped and not crash the scorer."""
    score, level = compute_risk_score(
        anomaly_rate=5.0,
        label_error_rate=99.0,
        generalization_gap=10.0,
        loss_variance=10.0,
        influence_skew=10.0,
        distribution_shift=10.0,
    )
    assert 0.0 <= score <= 100.0
