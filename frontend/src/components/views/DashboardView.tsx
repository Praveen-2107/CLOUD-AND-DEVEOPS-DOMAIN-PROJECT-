'use client';

import { useEffect, useState } from 'react';
import { Database, ShieldCheck, Sparkles, TrendingUp, Cpu, Layers, ClipboardList, ArrowRight } from 'lucide-react';
import { fetchDashboardStats } from '@/lib/api';
import type { DashboardStats } from '@/types';
import type { NavSection } from '@/app/page';
import ThreatOverview from '@/components/ThreatOverview';
import RecentActivity from '@/components/RecentActivity';
import clsx from 'clsx';

interface StatCard {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  glow: string;
  suffix?: string;
}

interface DashboardViewProps {
  onNavigate: (section: NavSection) => void;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch((e) => setError(e.message || 'Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  const cards: StatCard[] = stats
    ? [
        { title: 'Datasets Analyzed', value: stats.datasets_analyzed, icon: Database, color: 'text-neon-cyan', glow: 'glow-cyan', suffix: '' },
        { title: 'Threats Neutralized', value: stats.threats_neutralized, icon: ShieldCheck, color: 'text-threat-red', glow: 'glow-red', suffix: '' },
        { title: 'Datasets Purified', value: stats.datasets_purified, icon: Sparkles, color: 'text-neon-violet', glow: 'glow-violet', suffix: '' },
        { title: 'Avg Recovery Rate', value: stats.average_recovery_rate, icon: TrendingUp, color: 'text-electric-blue', glow: 'glow-blue', suffix: '%' },
      ]
    : [];

  const coreModules = [
    {
      name: 'Detection Engine',
      description: 'Spectral signatures, clustering, influence functions',
      icon: Cpu,
      tags: ['Spectral', 'Clustering', 'Influence'],
      tagColor: 'text-neon-cyan border-neon-cyan/30 bg-neon-cyan/5',
    },
    {
      name: 'Mitigation Core',
      description: 'Automated poisoned sample removal and dataset reconstruction',
      icon: Layers,
      tags: ['Filtering', 'Reconstruction', 'Integrity'],
      tagColor: 'text-neon-violet border-neon-violet/30 bg-neon-violet/5',
    },
    {
      name: 'Audit System',
      description: 'Threat tracking, compliance metrics, logging analytics',
      icon: ClipboardList,
      tags: ['Tracking', 'Metrics', 'Compliance'],
      tagColor: 'text-electric-blue border-electric-blue/30 bg-electric-blue/5',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading && (
          <>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="panel p-5 animate-pulse h-28" />
            ))}
          </>
        )}
        {error && (
          <div className="col-span-4 panel p-5 text-threat-red text-sm">
            ⚠ Backend offline: {error}. Start{' '}
            <code className="font-mono bg-white/5 px-1 rounded">uvicorn app.main:app --reload</code> in the{' '}
            <code className="font-mono bg-white/5 px-1 rounded">backend/</code> directory.
          </div>
        )}
        {cards.map(({ title, value, icon: Icon, color, glow, suffix }) => (
          <div key={title} className={clsx('panel p-5 flex items-center gap-4', glow)}>
            <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center bg-white/5 flex-shrink-0', color)}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{title}</p>
              <p className={clsx('text-2xl font-bold', color)}>
                {value}
                {suffix}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Core Modules + Threat Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Core Modules */}
        <div className="xl:col-span-2 panel p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
            Core Security Modules
          </h2>
          <div className="space-y-3">
            {coreModules.map(({ name, description, icon: Icon, tags, tagColor }) => (
              <div
                key={name}
                className="flex items-start gap-4 bg-white/3 border border-border-glow rounded-lg p-4 hover:border-neon-cyan/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-neon-cyan/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-neon-cyan" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white mb-1">{name}</p>
                  <p className="text-xs text-slate-500 mb-2">{description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className={clsx('text-xs px-2 py-0.5 rounded-full border font-mono', tagColor)}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Threat Overview */}
        {stats && (
          <ThreatOverview
            dataPoisoningPct={stats.data_poisoning_pct}
            backdoorAttacksPct={stats.backdoor_attacks_pct}
            adversarialInputsPct={stats.adversarial_inputs_pct}
            modelIntegrityPct={stats.model_integrity_pct}
          />
        )}
      </div>

      {/* Detection Methods + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Detection methods */}
        <div className="panel p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
            Detection Methods
          </h2>
          <div className="space-y-2">
            {['Spectral Signatures', 'Activation Clustering', 'Influence Functions'].map((method, i) => (
              <div
                key={method}
                className="flex items-center gap-3 bg-white/3 border border-border-glow rounded-lg p-3"
              >
                <div
                  className={clsx(
                    'w-2 h-2 rounded-full',
                    ['bg-neon-cyan', 'bg-neon-violet', 'bg-electric-blue'][i]
                  )}
                />
                <span className="text-sm text-slate-300">{method}</span>
                <span className="ml-auto text-xs font-mono text-emerald-400">ACTIVE</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="xl:col-span-2 panel p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 h-[calc(100%-2rem)]">
            {[
              { label: 'Upload Dataset', section: 'upload', color: 'neon-cyan' },
              { label: 'View Audit Logs', section: 'audit', color: 'neon-violet' },
              { label: 'Deploy Analysis', section: 'detection', color: 'electric-blue' },
            ].map(({ label, section, color }) => (
              <button
                key={section}
                onClick={() => onNavigate(section as NavSection)}
                className={clsx(
                  'flex flex-col items-center justify-center gap-2 border rounded-xl p-5 hover:bg-white/5 transition-all group',
                  color === 'neon-cyan' && 'border-neon-cyan/30 hover:border-neon-cyan/60',
                  color === 'neon-violet' && 'border-neon-violet/30 hover:border-neon-violet/60',
                  color === 'electric-blue' && 'border-electric-blue/30 hover:border-electric-blue/60'
                )}
              >
                <ArrowRight
                  className={clsx(
                    'w-6 h-6 transition-transform group-hover:translate-x-1',
                    color === 'neon-cyan' && 'text-neon-cyan',
                    color === 'neon-violet' && 'text-neon-violet',
                    color === 'electric-blue' && 'text-electric-blue'
                  )}
                />
                <span className="text-sm font-medium text-slate-300 text-center">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {stats && <RecentActivity entries={stats.recent_activity} />}
    </div>
  );
}
