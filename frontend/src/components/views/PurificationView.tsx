'use client';

import { useState } from 'react';
import { Sparkles, Download, AlertTriangle, CheckCircle } from 'lucide-react';
import { purifyDataset, getPurifiedDownloadUrl } from '@/lib/api';
import type { PurificationResult } from '@/types';
import clsx from 'clsx';

interface Props {
  datasetId: number | null;
}

export default function PurificationView({ datasetId }: Props) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PurificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePurify = async () => {
    if (!datasetId) return;
    setRunning(true);
    setError(null);
    try {
      const res = await purifyDataset(datasetId);
      setResult(res);
    } catch (e: unknown) {
      const axiosErr = e as { response?: { data?: { detail?: string } }; message?: string };
      setError(axiosErr.response?.data?.detail ?? axiosErr.message ?? String(e));
    } finally {
      setRunning(false);
    }
  };

  if (!datasetId) {
    return (
      <div className="panel p-8 text-center space-y-3">
        <Sparkles className="w-12 h-12 text-slate-600 mx-auto" />
        <p className="text-slate-400 font-medium">No dataset selected</p>
        <p className="text-sm text-slate-600">Upload a dataset and run detection before purification.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-neon-violet" /> Dataset Purification
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Remove the most anomalous and mislabelled samples to produce a clean, defensible dataset.
          Dataset <span className="text-neon-cyan font-mono">#{datasetId}</span>
        </p>
      </div>

      {/* Steps */}
      <div className="panel p-5 space-y-3">
        <h3 className="text-xs text-slate-400 uppercase tracking-wider">Purification Steps</h3>
        {[
          'Re-score all samples with Isolation Forest',
          'Remove the top anomalous samples proportional to detected anomaly rate',
          'Apply Cleanlab label correction on remaining samples',
          'Export cleaned dataset as downloadable CSV',
        ].map((step, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-neon-violet/20 border border-neon-violet/40 text-neon-violet text-xs flex items-center justify-center font-bold flex-shrink-0">
              {i + 1}
            </div>
            <p className="text-sm text-slate-400">{step}</p>
          </div>
        ))}
      </div>

      <button
        onClick={handlePurify}
        disabled={running}
        className={clsx(
          'w-full btn-neon border-neon-violet text-neon-violet hover:bg-neon-violet/10 py-3 flex items-center justify-center gap-2 text-base',
          running && 'opacity-60 cursor-not-allowed'
        )}
      >
        {running ? (
          <>
            <div className="w-4 h-4 border border-neon-violet border-t-transparent rounded-full animate-spin" />
            Purifying Dataset…
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" /> Purify Dataset
          </>
        )}
      </button>

      {error && (
        <div className="panel p-5 border-threat-red/30">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-threat-red flex-shrink-0" />
            <div>
              <p className="text-threat-red text-sm font-semibold">Purification Failed</p>
              <p className="text-slate-400 text-xs mt-1">{error}</p>
              <p className="text-slate-600 text-xs mt-2">
                Ensure detection has been run for this dataset first.
              </p>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="panel p-5 border-neon-violet/30 glow-violet space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-emerald-400 font-semibold text-sm">Purification Complete</p>
              <p className="text-slate-400 text-xs mt-1">{result.message}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Original Rows', value: result.original_rows.toLocaleString(), color: 'text-slate-300' },
              { label: 'Removed Rows', value: result.removed_rows.toLocaleString(), color: 'text-threat-red' },
              { label: 'Purified Rows', value: result.purified_rows.toLocaleString(), color: 'text-emerald-400' },
              { label: 'Recovery Rate', value: `${result.recovery_rate}%`, color: 'text-neon-violet' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white/3 border border-border-glow rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className={clsx('text-lg font-bold font-mono', color)}>{value}</p>
              </div>
            ))}
          </div>

          {/* Recovery bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>Recovery Rate</span>
              <span className="text-neon-violet font-mono">{result.recovery_rate}%</span>
            </div>
            <div className="h-3 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-neon-violet to-electric-blue rounded-full transition-all duration-1000"
                style={{ width: `${result.recovery_rate}%` }}
              />
            </div>
          </div>

          {/* Download */}
          <a
            href={getPurifiedDownloadUrl(result.output_filename)}
            download={result.output_filename}
            className="flex items-center justify-center gap-2 w-full btn-neon border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 py-2.5"
          >
            <Download className="w-4 h-4" /> Download Purified CSV
          </a>
        </div>
      )}
    </div>
  );
}
