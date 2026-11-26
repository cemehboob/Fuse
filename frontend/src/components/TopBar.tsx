import React from 'react';
import { LogOut, Search, Server, Shield } from 'lucide-react';
import type { AuthUser } from '../types/fuse';

interface TopBarProps {
  user: AuthUser;
  environment: string;
  onEnvChange: (env: string) => void;
  demoMode: boolean;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  user,
  environment,
  onEnvChange,
  demoMode,
  onLogout,
}) => {
  return (
    <header className="h-16 bg-[#0b101b]/80 backdrop-blur-md border-b border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-80 hidden md:block">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search integrations, correlation IDs, connections..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60"
          />
        </div>
        {demoMode && (
          <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-medium">
            Local Preview Mode (Offline Sample Data)
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1">
          <Server className="w-3.5 h-3.5 text-indigo-400" />
          <select
            value={environment}
            onChange={(e) => onEnvChange(e.target.value)}
            className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-slate-900">All Environments</option>
            <option value="DEV" className="bg-slate-900">DEV</option>
            <option value="STAGING" className="bg-slate-900">STAGING</option>
            <option value="PROD" className="bg-slate-900">PROD</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-medium text-slate-200">{user.fullName}</div>
            <div className="text-[10px] text-indigo-400 flex items-center justify-end gap-1">
              <Shield className="w-2.5 h-2.5" />
              {user.role}
            </div>
          </div>
          <button
            onClick={onLogout}
            title="Sign out"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-slate-800/70 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
