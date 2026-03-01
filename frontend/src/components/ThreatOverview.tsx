'use client';

import clsx from 'clsx';

interface Props {
  dataPoisoningPct: number;
  backdoorAttacksPct: number;
  adversarialInputsPct: number;
  modelIntegrityPct: number;
}

interface ThreatMetric {
  label: string;
  value: number;
  barColor: string;
  textColor: string;
  inverted?: boolean; // higher = better (model integrity)
}

export default function ThreatOverview({
  dataPoisoningPct,
  backdoorAttacksPct,
  adversarialInputsPct,
  modelIntegrityPct,
}: Props) {
  const metrics: ThreatMetric[] = [
    { label: 'Data Poisoning', value: dataPoisoningPct, barColor: 'bg-threat-red', textColor: 'text-threat-red' },
    { label: 'Backdoor Attacks', value: backdoorAttacksPct, barColor: 'bg-orange-500', textColor: 'text-orange-400' },
    { label: 'Adversarial Inputs', value: adversarialInputsPct, barColor: 'bg-yellow-500', textColor: 'text-yellow-400' },
    { label: 'Model Integrity', value: modelIntegrityPct, barColor: 'bg-emerald-500', textColor: 'text-emerald-400', inverted: true },
  ];

  return (
    <div className="panel p-5">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
        Threat Overview
      </h2>
      <div className="space-y-4">
        {metrics.map(({ label, value, barColor, textColor, inverted }) => {
          const display = Math.min(100, Math.max(0, value));
          return (
            <div key={label}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs text-slate-400">{label}</span>
                <span className={clsx('text-xs font-mono font-semibold', textColor)}>
                  {display.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={clsx('h-full rounded-full transition-all duration-1000 ease-out', barColor)}
                  style={{ width: `${display}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
