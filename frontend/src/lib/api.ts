import axios from 'axios';
import type {
  AuditLogEntry,
  DashboardStats,
  DatasetUploadResponse,
  DetectionResult,
  PurificationResult,
} from '@/types';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 120_000,
});

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await api.get<DashboardStats>('/dashboard/stats');
  return res.data;
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export async function uploadDataset(file: File): Promise<DatasetUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post<DatasetUploadResponse>('/upload-dataset', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

// ─── Detection ────────────────────────────────────────────────────────────────

export async function runDetection(datasetId: number): Promise<DetectionResult> {
  const res = await api.post<DetectionResult>(`/detect/${datasetId}`);
  return res.data;
}

export async function getDetectionResults(datasetId: number): Promise<DetectionResult | null> {
  try {
    const res = await api.get<DetectionResult>(`/detect/results/${datasetId}`);
    return res.data;
  } catch {
    return null;
  }
}

// ─── Purification ─────────────────────────────────────────────────────────────

export async function purifyDataset(datasetId: number): Promise<PurificationResult> {
  const res = await api.post<PurificationResult>(`/purify/${datasetId}`);
  return res.data;
}

export function getPurifiedDownloadUrl(filename: string): string {
  return `http://localhost:8000/api/purify/download/${filename}`;
}

// ─── Audit ────────────────────────────────────────────────────────────────────

export async function fetchAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  const res = await api.get<AuditLogEntry[]>('/audit-logs', { params: { limit } });
  return res.data;
}
