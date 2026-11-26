import React from 'react';

const STYLES: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  CONNECTED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  COMPLETED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  DEPLOYED: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  VALID: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  RUNNING: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  RETRYING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  WARNING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  DRAFT: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  NOT_DEPLOYED: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  FAILED: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  ERROR: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  PROD: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  STAGING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  DEV: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
};

export const StatusBadge: React.FC<{ value: string }> = ({ value }) => {
  const cls = STYLES[value] || 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {value.replace(/_/g, ' ')}
    </span>
  );
};
