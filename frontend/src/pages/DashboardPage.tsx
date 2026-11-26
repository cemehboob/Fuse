import React from 'react';
import { Activity, AlertCircle, CheckCircle2, Cpu, GitBranch, Zap } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { ApplicationItem, ConnectionItem, ExecutionItem, IntegrationItem } from '../types/fuse';

interface DashboardProps {
  apps: ApplicationItem[];
  connections: ConnectionItem[];
  integrations: IntegrationItem[];
  executions: ExecutionItem[];
  onNavigateDesigner: () => void;
}

const THROUGHPUT_DATA = [
  { hour: '08:00', ok: 142, err: 2 },
  { hour: '09:00', ok: 198, err: 4 },
  { hour: '10:00', ok: 265, err: 1 },
  { hour: '11:00', ok: 310, err: 3 },
  { hour: '12:00', ok: 240, err: 0 },
  { hour: '13:00', ok: 289, err: 2 },
  { hour: '14:00', ok: 334, err: 1 },
];

export const DashboardPage: React.FC<DashboardProps> = ({
  apps,
  connections,
  integrations,
  executions,
  onNavigateDesigner,
}) => {
  const activeIntegrations = integrations.filter((i) => i.status === 'ACTIVE').length;
  const failedExecs = executions.filter((e) => e.status === 'FAILED').length;
  const avgLatency = executions.length
    ? Math.round(executions.reduce((acc, e) => acc + e.durationMs, 0) / executions.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white tracking-tight">Operations Command Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time health of self-hosted Apache Camel routes, adapters, and production endpoints
          </p>
        </div>
        <button
          onClick={onNavigateDesigner}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white shadow-lg shadow-indigo-500/20 transition-all"
        >
          <Zap className="w-3.5 h-3.5" />
          Open Workflow Designer
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Active Integrations',
            value: `${activeIntegrations} / ${integrations.length}`,
            sub: 'Deployed on Camel 4.8',
            icon: <GitBranch className="w-4 h-4 text-indigo-400" />,
            accent: 'border-indigo-500/20',
          },
          {
            label: 'Connected Systems',
            value: `${apps.length} Apps`,
            sub: `${connections.length} encrypted connections`,
            icon: <Cpu className="w-4 h-4 text-cyan-400" />,
            accent: 'border-cyan-500/20',
          },
          {
            label: 'Avg Execution Latency',
            value: `${avgLatency} ms`,
            sub: 'Last 50 transactions',
            icon: <Activity className="w-4 h-4 text-emerald-400" />,
            accent: 'border-emerald-500/20',
          },
          {
            label: 'Failed / DLQ Alerts',
            value: `${failedExecs}`,
            sub: failedExecs > 0 ? 'Requires replay review' : 'All queues nominal',
            icon: <AlertCircle className={`w-4 h-4 ${failedExecs > 0 ? 'text-rose-400' : 'text-emerald-400'}`} />,
            accent: failedExecs > 0 ? 'border-rose-500/30' : 'border-slate-800',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-xl bg-[#0e1422] border ${kpi.accent} p-4 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
              <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">{kpi.icon}</div>
            </div>
            <div className="mt-3 text-2xl font-semibold text-white tracking-tight">{kpi.value}</div>
            <div className="mt-1 text-[11px] text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts + Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl bg-[#0e1422] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Integration Throughput (Hourly)</h2>
              <p className="text-[11px] text-slate-400">Completed vs. Dead-Lettered messages</p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-indigo-300">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> Completed
              </span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Failed
              </span>
            </div>
          </div>
          <div className="h-48 flex items-end gap-3 pt-4 border-b border-slate-800/80 pb-2">
            {THROUGHPUT_DATA.map((d) => {
              const hPct = Math.round((d.ok / 350) * 100);
              return (
                <div key={d.hour} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full flex items-end justify-center gap-1 h-36">
                    <div
                      style={{ height: `${hPct}%` }}
                      className="w-full max-w-[34px] rounded-t-md bg-gradient-to-t from-indigo-600/80 to-cyan-400/80 group-hover:from-indigo-500 group-hover:to-cyan-300 transition-all relative"
                      title={`${d.ok} completed`}
                    />
                    {d.err > 0 && (
                      <div
                        style={{ height: `${Math.max(8, d.err * 6)}%` }}
                        className="w-2 rounded-t-sm bg-rose-500/80"
                        title={`${d.err} failed`}
                      />
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{d.hour}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 flex flex-col">
          <h2 className="text-sm font-semibold text-white mb-1">Connection Health</h2>
          <p className="text-[11px] text-slate-400 mb-4">Encrypted production & staging pools</p>
          <div className="space-y-3 flex-1">
            {connections.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-lg bg-slate-900/70 border border-slate-800/80 flex items-center justify-between"
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-medium text-slate-200 truncate">{c.name}</div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">
                    {c.adapterCode} · {c.environmentCode}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-medium shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {c.lastTestStatus || 'READY'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Executions */}
      <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Recent Correlation Traces</h2>
          <span className="text-[11px] text-slate-400">Live execution telemetry</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/40">
                <th className="py-3 px-5 font-medium">Correlation ID</th>
                <th className="py-3 px-4 font-medium">Integration</th>
                <th className="py-3 px-4 font-medium">Env</th>
                <th className="py-3 px-4 font-medium">Trigger</th>
                <th className="py-3 px-4 font-medium">Duration</th>
                <th className="py-3 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {executions.map((ex) => (
                <tr key={ex.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-5 font-mono text-indigo-300">{ex.correlationId}</td>
                  <td className="py-3 px-4 font-medium text-slate-200">
                    {ex.integrationCode || ex.integrationId} <span className="text-slate-500">v{ex.integrationVersion}</span>
                  </td>
                  <td className="py-3 px-4"><StatusBadge value={ex.environmentCode} /></td>
                  <td className="py-3 px-4 text-slate-400">{ex.triggerType}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{ex.durationMs} ms</td>
                  <td className="py-3 px-4"><StatusBadge value={ex.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
