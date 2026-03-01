// Shared TypeScript types for the BlackForge AI Platform

export interface DatasetUploadResponse {
  dataset_id: number;
  filename: string;
  n_rows: number;
  n_features: number;
  label_column: string | null;
  message: string;
}

export interface SuspiciousSample {
  row_index: number;
  anomaly_score: number;
  label_issue: boolean;
  influence_score: number;
  reason: string;
}

export interface DetectionResult {
  dataset_id: number;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  anomaly_rate: number;
  label_error_rate: number;
  generalization_gap: number;
  loss_variance: number;
  influence_skew: number;
  distribution_shift: number;
  n_suspicious: number;
  suspicious_samples: SuspiciousSample[];
  train_accuracy: number;
  val_accuracy: number;
  anomaly_distribution: number[];
  loss_distribution: number[];
  risk_trend: number[];
  analyzed_at: string;
}

export interface PurificationResult {
  dataset_id: number;
  original_rows: number;
  purified_rows: number;
  removed_rows: number;
  recovery_rate: number;
  output_filename: string;
  message: string;
}

export interface AuditLogEntry {
  id: number;
  dataset_id: number | null;
  action: string;
  detail: string | null;
  risk_score: number | null;
  threat_level: string | null;
  created_at: string;
}

export interface DashboardStats {
  datasets_analyzed: number;
  threats_neutralized: number;
  datasets_purified: number;
  average_recovery_rate: number;
  data_poisoning_pct: number;
  backdoor_attacks_pct: number;
  adversarial_inputs_pct: number;
  model_integrity_pct: number;
  recent_activity: AuditLogEntry[];
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
