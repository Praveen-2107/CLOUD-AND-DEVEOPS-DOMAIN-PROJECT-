'use client';

import { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { uploadDataset } from '@/lib/api';
import type { DatasetUploadResponse } from '@/types';
import clsx from 'clsx';

interface Props {
  onUploaded: (datasetId: number) => void;
}

export default function UploadView({ onUploaded }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<DatasetUploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const res = await uploadDataset(file);
      setResult(res);
      setTimeout(() => onUploaded(res.dataset_id), 1500);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Upload className="w-5 h-5 text-neon-cyan" /> Upload Dataset
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Upload a CSV or Excel file to begin poisoning analysis. The label column will be auto-detected.
        </p>
      </div>

      {/* Drop zone */}
      <label
        className={clsx(
          'panel flex flex-col items-center justify-center gap-4 p-12 cursor-pointer transition-all border-2 border-dashed',
          dragging ? 'border-neon-cyan glow-cyan bg-neon-cyan/5' : 'border-border-glow hover:border-neon-cyan/50',
          uploading && 'opacity-60 pointer-events-none'
        )}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={onInputChange}
          disabled={uploading}
        />
        {uploading ? (
          <>
            <div className="w-12 h-12 rounded-full border-2 border-neon-cyan border-t-transparent animate-spin" />
            <p className="text-neon-cyan font-mono text-sm">Uploading & parsing…</p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-2xl bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center">
              <Upload className="w-8 h-8 text-neon-cyan" />
            </div>
            <div className="text-center">
              <p className="text-white font-medium">Drag & drop your dataset here</p>
              <p className="text-slate-500 text-sm mt-1">or click to browse</p>
              <p className="text-slate-600 text-xs mt-3">Supported formats: CSV, XLSX, XLS</p>
            </div>
          </>
        )}
      </label>

      {/* Result */}
      {result && (
        <div className="panel p-5 border-emerald-500/30 glow-blue">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-emerald-400 font-semibold text-sm">Upload Successful</p>
              <p className="text-slate-400 text-xs mt-1">{result.message}</p>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {[
                  ['Dataset ID', `#${result.dataset_id}`],
                  ['Filename', result.filename],
                  ['Rows', result.n_rows.toLocaleString()],
                  ['Features', result.n_features],
                  ['Label Column', result.label_column ?? 'Not detected'],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex gap-2">
                    <span className="text-xs text-slate-500">{k}:</span>
                    <span className="text-xs text-neon-cyan font-mono">{String(v)}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-3 animate-pulse">Redirecting to detection engine…</p>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="panel p-5 border-threat-red/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-threat-red flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-threat-red font-semibold text-sm">Upload Failed</p>
              <p className="text-slate-400 text-xs mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="panel p-5">
        <div className="flex items-start gap-3">
          <FileText className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-slate-400 mb-2">Dataset Requirements</p>
            <ul className="space-y-1 text-xs text-slate-500 list-disc list-inside">
              <li>At minimum 10 rows of data</li>
              <li>Must include at least one numeric feature column</li>
              <li>Label column auto-detected from common names (label, target, class, y)</li>
              <li>Missing values are handled automatically via median imputation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
