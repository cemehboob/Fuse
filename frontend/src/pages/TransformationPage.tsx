import React, { useState } from 'react';
import { ArrowRight, Play, ShieldCheck } from 'lucide-react';

interface MappingRule {
  id: string;
  sourceField: string;
  targetField: string;
  fn: 'DIRECT' | 'UPPER' | 'TRIM' | 'MASK_PHONE' | 'ISO_DATE';
}

const SAMPLE_INPUT = {
  customerId: '  crm-98412  ',
  fullName: 'Layla Al-Mansoor',
  msisdn: '+966501234567',
  status: 'active',
};

export const TransformationPage: React.FC = () => {
  const [mappings, setMappings] = useState<MappingRule[]>([
    { id: 'm1', sourceField: 'customerId', targetField: 'subscriberRef', fn: 'TRIM' },
    { id: 'm2', sourceField: 'fullName', targetField: 'accountName', fn: 'UPPER' },
    { id: 'm3', sourceField: 'msisdn', targetField: 'contactMasked', fn: 'MASK_PHONE' },
    { id: 'm4', sourceField: 'status', targetField: 'bssState', fn: 'UPPER' },
  ]);

  const applyTransform = () => {
    const out: Record<string, string> = {};
    for (const m of mappings) {
      const raw = String((SAMPLE_INPUT as Record<string, string>)[m.sourceField] ?? '');
      if (m.fn === 'TRIM') out[m.targetField] = raw.trim();
      else if (m.fn === 'UPPER') out[m.targetField] = raw.trim().toUpperCase();
      else if (m.fn === 'MASK_PHONE') out[m.targetField] = raw.replace(/\d(?=\d{4})/g, '*');
      else out[m.targetField] = raw;
    }
    return out;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Data Transformation Designer</h1>
          <p className="text-xs text-slate-400">
            Sandboxed declarative mapping engine (JSON / XML / CSV) — zero arbitrary code execution
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
          <ShieldCheck className="w-3.5 h-3.5" /> Sandboxed Expressions Only
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-4">
          <div className="text-xs font-semibold text-slate-300 mb-2">Source Sample (CRM JSON)</div>
          <pre className="p-3 rounded-lg bg-[#070b12] border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
            {JSON.stringify(SAMPLE_INPUT, null, 2)}
          </pre>
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-300">Field Mappings & Functions</div>
          {mappings.map((m) => (
            <div key={m.id} className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-xs">
              <span className="font-mono text-cyan-300 truncate">{m.sourceField}</span>
              <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
              <select
                value={m.fn}
                onChange={(e) =>
                  setMappings((prev) =>
                    prev.map((x) => (x.id === m.id ? { ...x, fn: e.target.value as MappingRule['fn'] } : x))
                  )
                }
                className="bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] font-mono text-indigo-300"
              >
                <option value="DIRECT">DIRECT</option>
                <option value="TRIM">TRIM</option>
                <option value="UPPER">UPPER</option>
                <option value="MASK_PHONE">MASK_PHONE</option>
              </select>
              <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="font-mono text-emerald-300 truncate">{m.targetField}</span>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-[#0e1422] border border-slate-800/80 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300">Live Output Preview (BSS Canonical)</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-indigo-400">
              <Play className="w-3 h-3" /> Real-time
            </span>
          </div>
          <pre className="p-3 rounded-lg bg-[#070b12] border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto">
            {JSON.stringify(applyTransform(), null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
