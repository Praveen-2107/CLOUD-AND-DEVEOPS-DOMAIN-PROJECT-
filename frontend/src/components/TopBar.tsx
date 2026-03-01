'use client';

import { Bell, Settings, Wifi } from 'lucide-react';

export default function TopBar() {
  const now = new Date().toLocaleString('en-US', {
    month: 'short', day: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  });

  return (
    <header className="h-16 bg-panel-bg border-b border-border-glow flex items-center px-6 gap-4 flex-shrink-0">
      {/* Title block */}
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-white tracking-wide">Security Dashboard</h1>
          {/* LIVE badge */}
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot" />
            LIVE
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Adversarial ML Defense Platform &mdash; Real-time Threat Monitoring
        </p>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 text-slate-400">
        <div className="flex items-center gap-1.5 text-xs font-mono text-neon-cyan/70">
          <Wifi className="w-3.5 h-3.5" />
          <span>LOCAL</span>
        </div>
        <span className="text-xs font-mono text-slate-500">{now}</span>
        <button className="hover:text-neon-cyan transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <button className="hover:text-neon-cyan transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
