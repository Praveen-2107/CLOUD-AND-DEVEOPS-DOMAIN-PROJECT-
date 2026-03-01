'use client';

import { useEffect, useState } from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import { fetchAuditLogs } from '@/lib/api';
import type { AuditLogEntry } from '@/types';
import clsx from 'clsx';

function ThreatBadge({ level }: { level: string | null }) {
  if (!level) return <span className="text-slate-600">—</span>;
  const map: Record<string, string> = {
    HIGH: 'text-threat-red bg-threat-red/10 border-threat-red/30',
    MEDIUM: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    LOW: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    PURIFIED: 'text-neon-violet bg-neon-violet/10 border-neon-violet/30',
    INFO: 'text-slate-400 bg-white/5 border-border-glow',
  };
  return (
    <span className={clsx('px-2 py-0.5 text-xs font-mono border rounded-full', map[level] ?? 'text-slate-400 border-border-glow')}>
      {level}
    </span>
  );
}

export default function AuditView() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchAuditLogs(100)
      .then(setLogs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-electric-blue" /> Audit Logs
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Complete history of all platform actions — uploads, detections, purifications.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="btn-neon border-electric-blue text-electric-blue hover:bg-electric-blue/10 flex items-center gap-2"
        >
          <RefreshCw className={clsx('w-3.5 h-3.5', loading && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="panel p-4 border-threat-red/30 text-threat-red text-sm">{error}</div>
      )}

      <div className="panel p-5">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-electric-blue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-10">No audit log entries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-glow text-xs text-slate-500 uppercase tracking-wider">
                  {['#', 'Dataset', 'Action', 'Risk Score', 'Threat Level', 'Timestamp', 'Detail'].map((h) => (
                    <th key={h} className="text-left pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border-glow/40 hover:bg-white/3 transition-colors">
                    <td className="py-3 pr-4 text-slate-600 font-mono text-xs">{log.id}</td>
                    <td className="py-3 pr-4 text-neon-cyan font-mono text-xs">
                      {log.dataset_id != null ? `#${log.dataset_id}` : '—'}
                    </td>
                    <td className="py-3 pr-4 text-slate-300 font-mono text-xs">{log.action}</td>
                    <td className="py-3 pr-4 text-slate-300 font-mono text-xs">
                      {log.risk_score != null ? log.risk_score.toFixed(1) : '—'}
                    </td>
                    <td className="py-3 pr-4"><ThreatBadge level={log.threat_level} /></td>
                    <td className="py-3 pr-4 text-slate-500 text-xs font-mono whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 text-slate-500 text-xs max-w-[250px] truncate">{log.detail ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary chips */}
      {!loading && logs.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Total Entries', value: logs.length, color: 'text-slate-300' },
            { label: 'HIGH Threats', value: logs.filter(l => l.threat_level === 'HIGH').length, color: 'text-threat-red' },
            { label: 'Purifications', value: logs.filter(l => l.action === 'PURIFICATION').length, color: 'text-neon-violet' },
            { label: 'Uploads', value: logs.filter(l => l.action === 'UPLOAD').length, color: 'text-neon-cyan' },
          ].map(({ label, value, color }) => (
            <div key={label} className="panel px-4 py-2 flex items-center gap-2">
              <span className="text-xs text-slate-500">{label}:</span>
              <span className={clsx('text-sm font-bold font-mono', color)}>{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
