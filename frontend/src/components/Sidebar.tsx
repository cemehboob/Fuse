import React from 'react';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  Cable,
  Clock,
  Cpu,
  FileCode2,
  GitBranch,
  LayoutDashboard,
  Plug,
  Rocket,
  ScrollText,
  Settings,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import type { NavSection } from '../types/fuse';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
}

const NAV_GROUPS: { title: string; items: { id: NavSection; label: string; icon: React.ReactNode }[] }[] = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'monitoring', label: 'Monitoring & Traces', icon: <Activity className="w-4 h-4" /> },
      { id: 'errors', label: 'Error & Replay', icon: <AlertTriangle className="w-4 h-4" /> },
    ],
  },
  {
    title: 'Registry & Connectivity',
    items: [
      { id: 'applications', label: 'Applications', icon: <AppWindow className="w-4 h-4" /> },
      { id: 'adapters', label: 'Adapters', icon: <Plug className="w-4 h-4" /> },
      { id: 'connections', label: 'Connections', icon: <Cable className="w-4 h-4" /> },
    ],
  },
  {
    title: 'Integration Studio',
    items: [
      { id: 'integrations', label: 'Integrations', icon: <GitBranch className="w-4 h-4" /> },
      { id: 'designer', label: 'Workflow Designer', icon: <Workflow className="w-4 h-4" /> },
      { id: 'transformations', label: 'Transformations', icon: <FileCode2 className="w-4 h-4" /> },
      { id: 'scheduler', label: 'Scheduler', icon: <Clock className="w-4 h-4" /> },
    ],
  },
  {
    title: 'Governance & Ops',
    items: [
      { id: 'deployments', label: 'Deployments', icon: <Rocket className="w-4 h-4" /> },
      { id: 'users', label: 'Users & RBAC', icon: <ShieldCheck className="w-4 h-4" /> },
      { id: 'audit', label: 'Audit Logs', icon: <ScrollText className="w-4 h-4" /> },
      { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ active, onSelect }) => {
  return (
    <aside className="w-64 shrink-0 bg-[#0b101b] border-r border-slate-800/80 flex flex-col h-screen sticky top-0">
      <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800/80">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="font-semibold text-sm tracking-tight text-white">Integration Fuse</div>
          <div className="text-[11px] text-slate-400">Self-Hosted Middleware</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelect(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800/80">
        <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Camel Runtime</span>
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Healthy
            </span>
          </div>
          <div className="mt-1 text-[10px] text-slate-500 font-mono">v4.8.1 · Java 21 LTS</div>
        </div>
      </div>
    </aside>
  );
};
