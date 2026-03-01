'use client';

import type { AuditLogEntry } from '@/types';
import clsx from 'clsx';

interface Props {
  entries: AuditLogEntry[];
}

function threatBadge(level: string | null) {
  if (!level) return null;
  const map: Record<string, string> = {
    HIGH: 'text-threat-red bg-threat-red/10 border-threat-red/30',
    MEDIUM: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    LOW: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    PURIFIED: 'text-neon-violet bg-neon-violet/10 border-neon-violet/30',
    INFO: 'text-slate-400 bg-white/5 border-border-glow',
  };
  return (
    <span
      className={clsx(
        'px-2 py-0.5 text-xs font-mono border rounded-full',
        map[level] ?? 'text-slate-400 border-border-glow bg-white/5'
      )}
    >
      {level}
    </span>
  );
}

export default function RecentActivity({ entries }: Props) {
  if (!entries.length) {
    return (
      <div className="panel p-5">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
          Recent Activity
        </h2>
        <p className="text-sm text-slate-500">No activity yet. Upload a dataset to get started.</p>
      </div>
    );
  }

  return (
    <div className="panel p-5">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
        Recent Activity
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-glow text-xs text-slate-500 uppercase tracking-wider">
              <th className="text-left pb-2 pr-4">Dataset</th>
              <th className="text-left pb-2 pr-4">Action</th>
              <th className="text-left pb-2 pr-4">Risk Score</th>
              <th className="text-left pb-2 pr-4">Threat Level</th>
              <th className="text-left pb-2 pr-4">Timestamp</th>
              <th className="text-left pb-2">Detail</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="border-b border-border-glow/50 hover:bg-white/3 transition-colors"
              >
                <td className="py-2.5 pr-4 text-neon-cyan font-mono text-xs">
                  {entry.dataset_id != null ? `#${entry.dataset_id}` : '—'}
                </td>
                <td className="py-2.5 pr-4 text-slate-300 font-mono text-xs">{entry.action}</td>
                <td className="py-2.5 pr-4 text-slate-300 font-mono text-xs">
                  {entry.risk_score != null ? entry.risk_score.toFixed(1) : '—'}
                </td>
                <td className="py-2.5 pr-4">{threatBadge(entry.threat_level)}</td>
                <td className="py-2.5 pr-4 text-slate-500 text-xs font-mono">
                  {new Date(entry.created_at).toLocaleString()}
                </td>
                <td className="py-2.5 text-slate-500 text-xs truncate max-w-[200px]">
                  {entry.detail ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
