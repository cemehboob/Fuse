import React, { useState } from 'react';
import { CheckCircle2, Lock, Play, Plus, RefreshCw, Server, ShieldAlert } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { AdapterItem, ApplicationItem, ConnectionItem } from '../types/fuse';

export const ApplicationsPage: React.FC<{
  apps: ApplicationItem[];
  onAddApp: (app: Partial<ApplicationItem>) => void;
}> = ({ apps, onAddApp }) => {
  const [showModal, setShowModal] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [appType, setAppType] = useState('BILLING');
  const [env, setEnv] = useState('DEV');
  const [owner, setOwner] = useState('Platform Team');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name) return;
    onAddApp({
      code: code.toUpperCase(),
      name,
      appType,
      environmentCode: env,
      owner,
      version: '1.0.0',
      supportedInterfaces: ['REST'],
      authMethod: 'OAUTH2',
      operationalStatus: 'ACTIVE',
      description: 'Registered enterprise application',
    });
    setCode('');
    setName('');
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Application Registry</h1>
          <p className="text-xs text-slate-400">Central catalog of production systems, legacy Oracle DBs, and APIs</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
        >
          <Plus className="w-3.5 h-3.5" /> Register Application
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {apps.map((app) => (
          <div key={app.id} className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 hover:border-indigo-500/40 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-indigo-400 font-semibold">{app.code}</span>
                  <StatusBadge value={app.environmentCode} />
                </div>
                <h3 className="text-sm font-semibold text-white mt-1">{app.name}</h3>
              </div>
              <StatusBadge value={app.operationalStatus} />
            </div>
            <p className="text-xs text-slate-400 mt-2">{app.description}</p>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>Type: <strong className="text-slate-200">{app.appType}</strong> · Auth: <strong className="text-slate-200">{app.authMethod}</strong></span>
              <span className="font-mono text-slate-500">v{app.version} · {app.owner}</span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-[#0e1422] border border-slate-700 p-6 space-y-4 shadow-2xl">
            <h2 className="text-base font-semibold text-white">Register Enterprise Application</h2>
            <div className="space-y-3">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Application Code (e.g. SAP-ERP-CORE)"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                required
              />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Application Name"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <select value={appType} onChange={(e) => setAppType(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white">
                  <option value="BILLING">BILLING</option>
                  <option value="CRM">CRM</option>
                  <option value="ERP">ERP</option>
                  <option value="PROVISIONING">PROVISIONING</option>
                  <option value="DATABASE">DATABASE</option>
                </select>
                <select value={env} onChange={(e) => setEnv(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white">
                  <option value="DEV">DEV</option>
                  <option value="STAGING">STAGING</option>
                  <option value="PROD">PROD</option>
                </select>
              </div>
              <input
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Owner Team"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white">Cancel</button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white">Save Application</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const AdaptersPage: React.FC<{ adapters: AdapterItem[] }> = ({ adapters }) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-semibold text-white">Adapter & Connector Registry</h1>
      <p className="text-xs text-slate-400">Standardized FuseAdapter SPI connectors for heterogeneous enterprise systems</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {adapters.map((a) => (
        <div key={a.id} className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 font-mono text-[11px] border border-indigo-500/25">{a.code}</span>
              <span className="text-[11px] font-mono text-slate-500">v{a.version}</span>
            </div>
            <h3 className="text-sm font-semibold text-white mt-3">{a.name}</h3>
            <p className="text-xs text-slate-400 mt-1.5">{a.description}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-1.5">
            {a.supportedOperations.map((op) => (
              <span key={op} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                {op}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ConnectionsPage: React.FC<{
  connections: ConnectionItem[];
  onTestConnection: (id: string) => Promise<{ success: boolean; status: string; message: string; latencyMs: number }>;
}> = ({ connections, onTestConnection }) => {
  const [testingId, setTestingId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, { success: boolean; message: string; latencyMs: number }>>({});

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const res = await onTestConnection(id);
      setResults((prev) => ({ ...prev, [id]: res }));
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-white">Connection Management</h1>
        <p className="text-xs text-slate-400">
          AES-256-GCM encrypted credentials with strict pool caps, timeouts, and read-only production safeguards
        </p>
      </div>

      <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/80 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/40">
              <th className="py-3 px-5">Connection</th>
              <th className="py-3 px-4">Adapter</th>
              <th className="py-3 px-4">Env</th>
              <th className="py-3 px-4">Safety Limits</th>
              <th className="py-3 px-4">Secrets</th>
              <th className="py-3 px-4">Test Status</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {connections.map((c) => {
              const res = results[c.id];
              return (
                <tr key={c.id} className="hover:bg-slate-800/30">
                  <td className="py-3.5 px-5">
                    <div className="font-medium text-white flex items-center gap-2">
                      <Server className="w-3.5 h-3.5 text-indigo-400" />
                      {c.name}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">{c.endpointUrl}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-cyan-300">{c.adapterCode}</td>
                  <td className="py-3.5 px-4"><StatusBadge value={c.environmentCode} /></td>
                  <td className="py-3.5 px-4 text-[11px] text-slate-400 font-mono">
                    Pool:{c.maxPoolSize} · {c.timeoutMs}ms {c.readOnly ? '· RO' : ''}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                      <Lock className="w-3 h-3" /> Encrypted
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {res ? (
                      <span className={`inline-flex items-center gap-1 text-[11px] ${res.success ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {res.success ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                        {res.message} ({res.latencyMs}ms)
                      </span>
                    ) : (
                      <StatusBadge value={c.lastTestStatus || 'UNTESTED'} />
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => handleTest(c.id)}
                      disabled={testingId === c.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs text-slate-200 transition-colors"
                    >
                      {testingId === c.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                      Test
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
