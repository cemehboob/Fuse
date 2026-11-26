import React from 'react';
import { Clock, Play, RotateCcw, Rocket, Shield, Workflow } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { AuditLogItem, ExecutionItem, IntegrationItem } from '../types/fuse';

export const IntegrationsPage: React.FC<{
  integrations: IntegrationItem[];
  onOpenDesigner: (item: IntegrationItem) => void;
  onDeploy: (id: string) => void;
  onExecute: (id: string) => void;
}> = ({ integrations, onOpenDesigner, onDeploy, onExecute }) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-semibold text-white">Integration Workflows</h1>
      <p className="text-xs text-slate-400">Manage versioned Camel integration flows, deployment state, and execution triggers</p>
    </div>

    <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/40">
            <th className="py-3 px-5">Integration</th>
            <th className="py-3 px-4">Env</th>
            <th className="py-3 px-4">Trigger / Mode</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Deployment</th>
            <th className="py-3 px-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60 text-xs">
          {integrations.map((item) => (
            <tr key={item.id} className="hover:bg-slate-800/30">
              <td className="py-3.5 px-5">
                <div className="font-semibold text-white">{item.name}</div>
                <div className="text-[11px] font-mono text-indigo-400">{item.code} · v{item.version}</div>
              </td>
              <td className="py-3.5 px-4"><StatusBadge value={item.environmentCode} /></td>
              <td className="py-3.5 px-4 text-slate-300">{item.triggerType} · {item.executionMode}</td>
              <td className="py-3.5 px-4"><StatusBadge value={item.status} /></td>
              <td className="py-3.5 px-4"><StatusBadge value={item.deploymentStatus} /></td>
              <td className="py-3.5 px-5 text-right space-x-2">
                <button onClick={() => onOpenDesigner(item)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200">
                  <Workflow className="w-3 h-3" /> Design
                </button>
                <button onClick={() => onDeploy(item.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 text-white">
                  <Rocket className="w-3 h-3" /> Deploy
                </button>
                <button onClick={() => onExecute(item.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white">
                  <Play className="w-3 h-3" /> Run
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const ExecutionsAndErrorsPage: React.FC<{
  executions: ExecutionItem[];
  errorsOnly?: boolean;
  onReplay: (exec: ExecutionItem) => void;
}> = ({ executions, errorsOnly, onReplay }) => {
  const rows = errorsOnly ? executions.filter((e) => e.status === 'FAILED') : executions;
  if (section === 'settings') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Platform, Storage & Logging Settings</h1>
          <p className="text-xs text-slate-400">
            Configure configuration source (PostgreSQL Database vs. File-Based JSON), log levels, and payload masking
          </p>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Configuration Storage Source</div>
              <div className="text-xs text-slate-400">
                Choose PostgreSQL Database or standalone File-Based JSON (no DB required)
              </div>
            </div>
            <select
              defaultValue="database"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300"
            >
              <option value="database">DATABASE (PostgreSQL 16)</option>
              <option value="file">FILE (Zero-DB JSON Config Dir)</option>
            </select>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono text-slate-400">
            Env Override: FUSE_CONFIG_SOURCE=file · SPRING_PROFILES_ACTIVE=file · FUSE_CONFIG_DIR=./config
          </div>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Orchestration & Adapter Log Level</div>
              <div className="text-xs text-slate-400">Controls both SLF4J/Logback output and persisted integration_logs</div>
            </div>
            <select
              defaultValue="DEBUG"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-300"
            >
              <option value="TRACE">TRACE (Full Wire + Steps)</option>
              <option value="DEBUG">DEBUG (Orchestration + Req/Res)</option>
              <option value="INFO">INFO (Lifecycle Summary)</option>
              <option value="WARN">WARN (Warnings & 4xx)</option>
              <option value="ERROR">ERROR (Failures Only)</option>
            </select>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="font-medium text-slate-200">Request / Response Payload Logging</div>
              <div className="text-slate-400">Automatically masks passwords, tokens, and API keys before persistence</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
              Enabled (Masked)
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-white">
          {errorsOnly ? 'Error Management & Selective Replay' : 'Monitoring & Execution History'}
        </h1>
        <p className="text-xs text-slate-400">
          {errorsOnly
            ? 'Dead-lettered and failed transactions with idempotent replay controls'
            : 'End-to-end correlation traces, durations, and retry telemetry'}
        </p>
      </div>
      <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/40">
              <th className="py-3 px-5">Correlation ID</th>
              <th className="py-3 px-4">Integration</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Retries</th>
              <th className="py-3 px-4">Details / Error</th>
              <th className="py-3 px-5 text-right">Replay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {rows.map((ex) => (
              <tr key={ex.id} className="hover:bg-slate-800/30">
                <td className="py-3 px-5 font-mono text-indigo-300">{ex.correlationId}</td>
                <td className="py-3 px-4 text-white">{ex.integrationCode || ex.integrationId}</td>
                <td className="py-3 px-4"><StatusBadge value={ex.status} /></td>
                <td className="py-3 px-4 font-mono text-slate-300">{ex.retryCount}</td>
                <td className="py-3 px-4 text-rose-300/90 max-w-md truncate">{ex.errorMessage || `${ex.durationMs} ms · OK`}</td>
                <td className="py-3 px-5 text-right">
                  <button
                    onClick={() => onReplay(ex)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200"
                  >
                    <RotateCcw className="w-3 h-3" /> Replay
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const GovernancePage: React.FC<{
  section: 'scheduler' | 'deployments' | 'users' | 'audit' | 'settings';
  audits: AuditLogItem[];
  integrations: IntegrationItem[];
}> = ({ section, audits, integrations }) => {
  if (section === 'audit') {
    if (section === 'settings') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Platform, Storage & Logging Settings</h1>
          <p className="text-xs text-slate-400">
            Configure configuration source (PostgreSQL Database vs. File-Based JSON), log levels, and payload masking
          </p>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Configuration Storage Source</div>
              <div className="text-xs text-slate-400">
                Choose PostgreSQL Database or standalone File-Based JSON (no DB required)
              </div>
            </div>
            <select
              defaultValue="database"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300"
            >
              <option value="database">DATABASE (PostgreSQL 16)</option>
              <option value="file">FILE (Zero-DB JSON Config Dir)</option>
            </select>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono text-slate-400">
            Env Override: FUSE_CONFIG_SOURCE=file · SPRING_PROFILES_ACTIVE=file · FUSE_CONFIG_DIR=./config
          </div>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Orchestration & Adapter Log Level</div>
              <div className="text-xs text-slate-400">Controls both SLF4J/Logback output and persisted integration_logs</div>
            </div>
            <select
              defaultValue="DEBUG"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-300"
            >
              <option value="TRACE">TRACE (Full Wire + Steps)</option>
              <option value="DEBUG">DEBUG (Orchestration + Req/Res)</option>
              <option value="INFO">INFO (Lifecycle Summary)</option>
              <option value="WARN">WARN (Warnings & 4xx)</option>
              <option value="ERROR">ERROR (Failures Only)</option>
            </select>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="font-medium text-slate-200">Request / Response Payload Logging</div>
              <div className="text-slate-400">Automatically masks passwords, tokens, and API keys before persistence</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
              Enabled (Masked)
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Immutable Audit Logs</h1>
          <p className="text-xs text-slate-400">Tamper-evident record of logins, connection tests, deployments, and replays</p>
        </div>
        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/40">
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Resource</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {audits.map((a) => (
                <tr key={a.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-5 font-mono text-slate-400">{a.createdAt}</td>
                  <td className="py-3 px-4 font-medium text-white">{a.actorUsername}</td>
                  <td className="py-3 px-4"><StatusBadge value={a.action} /></td>
                  <td className="py-3 px-4 font-mono text-cyan-300">{a.resourceType}:{a.resourceId}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">{JSON.stringify(a.details)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'users') {
    const roles = [
      { name: 'PLATFORM_ADMIN', desc: 'Full platform administration, security, and production deployment' },
      { name: 'INTEGRATION_ADMIN', desc: 'Manage applications, connections, and deploy integrations' },
      { name: 'INTEGRATION_DEVELOPER', desc: 'Design workflows, transformations, and test in non-prod' },
      { name: 'INTEGRATION_OPERATOR', desc: 'Execute, pause, retry, and replay integrations' },
      { name: 'MONITORING_USER', desc: 'Read-only access to dashboards, metrics, and execution traces' },
      { name: 'AUDITOR', desc: 'Read-only access to audit logs, compliance, and configurations' },
    ];
    if (section === 'settings') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Platform, Storage & Logging Settings</h1>
          <p className="text-xs text-slate-400">
            Configure configuration source (PostgreSQL Database vs. File-Based JSON), log levels, and payload masking
          </p>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Configuration Storage Source</div>
              <div className="text-xs text-slate-400">
                Choose PostgreSQL Database or standalone File-Based JSON (no DB required)
              </div>
            </div>
            <select
              defaultValue="database"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300"
            >
              <option value="database">DATABASE (PostgreSQL 16)</option>
              <option value="file">FILE (Zero-DB JSON Config Dir)</option>
            </select>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono text-slate-400">
            Env Override: FUSE_CONFIG_SOURCE=file · SPRING_PROFILES_ACTIVE=file · FUSE_CONFIG_DIR=./config
          </div>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Orchestration & Adapter Log Level</div>
              <div className="text-xs text-slate-400">Controls both SLF4J/Logback output and persisted integration_logs</div>
            </div>
            <select
              defaultValue="DEBUG"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-300"
            >
              <option value="TRACE">TRACE (Full Wire + Steps)</option>
              <option value="DEBUG">DEBUG (Orchestration + Req/Res)</option>
              <option value="INFO">INFO (Lifecycle Summary)</option>
              <option value="WARN">WARN (Warnings & 4xx)</option>
              <option value="ERROR">ERROR (Failures Only)</option>
            </select>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="font-medium text-slate-200">Request / Response Payload Logging</div>
              <div className="text-slate-400">Automatically masks passwords, tokens, and API keys before persistence</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
              Enabled (Masked)
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Users & RBAC Separation of Duties</h1>
          <p className="text-xs text-slate-400">Enterprise role-based access control matrix</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.name} className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-4 flex items-start gap-3">
              <Shield className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono text-xs font-semibold text-white">{r.name}</div>
                <div className="text-xs text-slate-400 mt-1">{r.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'settings') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-white">Platform, Storage & Logging Settings</h1>
          <p className="text-xs text-slate-400">
            Configure configuration source (PostgreSQL Database vs. File-Based JSON), log levels, and payload masking
          </p>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Configuration Storage Source</div>
              <div className="text-xs text-slate-400">
                Choose PostgreSQL Database or standalone File-Based JSON (no DB required)
              </div>
            </div>
            <select
              defaultValue="database"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300"
            >
              <option value="database">DATABASE (PostgreSQL 16)</option>
              <option value="file">FILE (Zero-DB JSON Config Dir)</option>
            </select>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono text-slate-400">
            Env Override: FUSE_CONFIG_SOURCE=file · SPRING_PROFILES_ACTIVE=file · FUSE_CONFIG_DIR=./config
          </div>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Orchestration & Adapter Log Level</div>
              <div className="text-xs text-slate-400">Controls both SLF4J/Logback output and persisted integration_logs</div>
            </div>
            <select
              defaultValue="DEBUG"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-indigo-300"
            >
              <option value="TRACE">TRACE (Full Wire + Steps)</option>
              <option value="DEBUG">DEBUG (Orchestration + Req/Res)</option>
              <option value="INFO">INFO (Lifecycle Summary)</option>
              <option value="WARN">WARN (Warnings & 4xx)</option>
              <option value="ERROR">ERROR (Failures Only)</option>
            </select>
          </div>
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="font-medium text-slate-200">Request / Response Payload Logging</div>
              <div className="text-slate-400">Automatically masks passwords, tokens, and API keys before persistence</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
              Enabled (Masked)
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-white capitalize">{section} Management</h1>
        <p className="text-xs text-slate-400">Self-hosted enterprise configuration & lifecycle controls</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((i) => (
          <div key={i.id} className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">{i.name}</div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-2">
                <Clock className="w-3 h-3 text-cyan-400" />
                {i.scheduleCron || 'Event / API Driven'}
              </div>
            </div>
            <StatusBadge value={i.deploymentStatus} />
          </div>
        ))}
      </div>
    </div>
  );
};
