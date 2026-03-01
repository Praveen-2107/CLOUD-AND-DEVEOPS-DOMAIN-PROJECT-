'use client';

import { Shield, Upload, FileText, Cpu, Sparkles, LayoutDashboard } from 'lucide-react';
import type { NavSection } from '@/app/page';
import clsx from 'clsx';

interface SidebarItem {
  id: NavSection;
  label: string;
  icon: React.ElementType;
}

const ITEMS: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Dataset', icon: Upload },
  { id: 'audit', label: 'Audit Logs', icon: FileText },
  { id: 'detection', label: 'Detection Engine', icon: Cpu },
  { id: 'purification', label: 'Purification', icon: Sparkles },
];

interface SidebarProps {
  active: NavSection;
  onNavigate: (section: NavSection) => void;
}

export default function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 bg-panel-bg border-r border-border-glow flex flex-col">
      {/* Logo */}
      <div className="p-5 border-b border-border-glow">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-neon-cyan to-electric-blue flex items-center justify-center glow-cyan">
            <Shield className="w-5 h-5 text-dark-navy" />
          </div>
          <div>
            <p className="text-sm font-bold text-neon-cyan text-glow-cyan tracking-wider">BLACKFORGE</p>
            <p className="text-xs text-slate-500">AI Security v2.0</p>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                isActive
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 glow-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              )}
            >
              <Icon
                className={clsx(
                  'w-4 h-4 flex-shrink-0 transition-all',
                  isActive ? 'text-neon-cyan' : 'text-slate-500 group-hover:text-slate-300'
                )}
              />
              <span>{label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-neon-cyan live-dot" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border-glow">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 live-dot" />
          <span className="text-xs text-slate-500">All systems operational</span>
        </div>
      </div>
    </aside>
  );
}
