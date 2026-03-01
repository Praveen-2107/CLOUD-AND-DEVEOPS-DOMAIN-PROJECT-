'use client';

import { useState } from 'react';
import { Cpu, Play, AlertTriangle, CheckCircle } from 'lucide-react';
import { runDetection } from '@/lib/api';
import type { DetectionResult } from '@/types';
import clsx from 'clsx';
import SecurityCharts from '@/components/SecurityCharts';

interface Props {
  datasetId: number | null;
  onPurify: () => void;
}

function RiskBadge({ level }: { level: string }) {
  const colours: Record<string, string> = {
    HIGH: 'text-threat-red border-threat-red/40 bg-threat-red/10',
    MEDIUM: 'text-yellow-400 border-yellow-400/40 bg-yellow-400/10',
    LOW: 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10',
  };
  return (
    <span className={clsx('px-3 py-1 text-sm font-bold font-mono border rounded-full', colours[level] ?? colours['LOW'])}>
      {level}
    </span>
  );
}

export default function DetectionView({ datasetId, onPurify }: Props) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!datasetId) return;
    setRunning(true);
    setError(null);
    try {
      const res = await runDetection(datasetId);
      setResult(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  };

  if (!datasetId) {
    return (
      <div className="panel p-8 text-center space-y-3">
        <Cpu className="w-12 h-12 text-slate-600 mx-auto" />
        <p className="text-slate-400 font-medium">No dataset selected</p>
        <p className="text-sm text-slate-600">Upload a dataset first, then return here to run detection.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-neon-cyan" /> Detection Engine
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Dataset <span className="text-neon-cyan font-mono">#{datasetId}</span> — Multi-method poisoning analysis
          </p>
        </div>
        <div className="flex gap-3">
          {result && (
            <button
              onClick={onPurify}
              className="btn-neon border-neon-violet text-neon-violet hover:bg-neon-violet/10"
            >
              Purify Dataset
            </button>
          )}
          <button
            onClick={handleRun}
            disabled={running}
            className={clsx('btn-neon flex items-center gap-2', running && 'opacity-60 cursor-not-allowed')}
          >
            {running ? (
              <>
                <div className="w-3.5 h-3.5 border border-neon-cyan border-t-transparent rounded-full animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Run Detection
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="panel p-5 border-threat-red/30">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-threat-red flex-shrink-0" />
            <div>
              <p className="text-threat-red text-sm font-semibold">Detection Failed</p>
              <p className="text-slate-400 text-xs mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {result && (
        <>
          {/* Risk Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Risk Score', value: `${result.risk_score.toFixed(1)}`, suffix: '/100', color: result.risk_level === 'HIGH' ? 'text-threat-red' : result.risk_level === 'MEDIUM' ? 'text-yellow-400' : 'text-emerald-400' },
              { label: 'Risk Level', value: <RiskBadge level={result.risk_level} />, color: '' },
              { label: 'Suspicious Samples', value: result.n_suspicious, color: 'text-orange-400' },
              { label: 'Label Error Rate', value: `${(result.label_error_rate * 100).toFixed(1)}%`, color: 'text-neon-violet' },
            ].map(({ label, value, suffix, color }) => (
              <div key={label} className="panel p-4">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">{label}</p>
                <div className={clsx('text-2xl font-bold', color)}>
                  {value}{suffix}
                </div>
              </div>
            ))}
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: 'Anomaly Rate', value: (result.anomaly_rate * 100).toFixed(1) + '%' },
              { label: 'Train Acc', value: (result.train_accuracy * 100).toFixed(1) + '%' },
              { label: 'Val Acc', value: (result.val_accuracy * 100).toFixed(1) + '%' },
              { label: 'Gen Gap', value: (result.generalization_gap * 100).toFixed(1) + '%' },
              { label: 'Loss Variance', value: result.loss_variance.toFixed(4) },
              { label: 'Dist Shift', value: result.distribution_shift.toFixed(4) },
            ].map(({ label, value }) => (
              <div key={label} className="panel p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className="text-sm font-bold text-neon-cyan font-mono">{value}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <SecurityCharts result={result} />

          {/* Suspicious Samples Table */}
          {result.suspicious_samples.length > 0 && (
            <div className="panel p-5">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
                Suspicious Samples ({result.suspicious_samples.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border-glow text-slate-500 uppercase tracking-wider">
                      <th className="text-left pb-2 pr-4">Row Index</th>
                      <th className="text-left pb-2 pr-4">Anomaly Score</th>
                      <th className="text-left pb-2 pr-4">Label Issue</th>
                      <th className="text-left pb-2 pr-4">Influence Score</th>
                      <th className="text-left pb-2">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.suspicious_samples.slice(0, 50).map((s) => (
                      <tr key={s.row_index} className="border-b border-border-glow/50 hover:bg-white/3">
                        <td className="py-2 pr-4 font-mono text-neon-cyan">#{s.row_index}</td>
                        <td className="py-2 pr-4 font-mono text-orange-400">{s.anomaly_score.toFixed(4)}</td>
                        <td className="py-2 pr-4">
                          {s.label_issue ? (
                            <span className="text-threat-red">● YES</span>
                          ) : (
                            <span className="text-slate-600">● NO</span>
                          )}
                        </td>
                        <td className="py-2 pr-4 font-mono text-neon-violet">{s.influence_score.toFixed(4)}</td>
                        <td className="py-2 text-slate-500">{s.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.suspicious_samples.length > 50 && (
                  <p className="text-xs text-slate-600 mt-2 text-center">
                    Showing top 50 of {result.suspicious_samples.length} suspicious samples
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
