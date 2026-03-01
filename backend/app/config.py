"""Application configuration using pydantic-settings."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration for the AI Security Platform."""

    # App info
    app_name: str = "AI-Powered Data Poisoning & Model Security Platform"
    app_version: str = "2.0.0"
    debug: bool = True

    # Paths
    base_dir: Path = Path(__file__).resolve().parent.parent
    data_dir: Path = base_dir / "data"
    db_path: str = str(base_dir / "security_platform.db")

    # Detection thresholds
    anomaly_contamination: float = 0.05
    lof_n_neighbors: int = 20
    zscore_threshold: float = 3.0
    knn_label_neighbors: int = 5

    # Risk scoring weights
    weight_anomaly_rate: float = 0.20
    weight_label_error_rate: float = 0.20
    weight_generalization_gap: float = 0.15
    weight_loss_variance: float = 0.15
    weight_influence_skew: float = 0.15
    weight_distribution_shift: float = 0.15

    # Risk thresholds
    risk_high_threshold: float = 65.0
    risk_medium_threshold: float = 35.0

    # Purification
    purification_top_pct: float = 0.05  # top 5% anomalous removed

    # LightGBM
    lgbm_n_estimators: int = 100
    lgbm_max_depth: int = 5
    lgbm_random_state: int = 42

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
settings.data_dir.mkdir(parents=True, exist_ok=True)
