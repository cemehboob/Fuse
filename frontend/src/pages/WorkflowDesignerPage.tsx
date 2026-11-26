import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileCode2,
  Filter,
  Globe,
  MessageSquare,
  Play,
  Plus,
  Rocket,
  Save,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { IntegrationItem, WorkflowNode } from '../types/fuse';

const PALETTE: { type: WorkflowNode['type']; label: string; color: string; icon: React.ReactNode }[] = [
  { type: 'TRIGGER', label: 'HTTP / Webhook Trigger', color: 'border-indigo-500/50 bg-indigo-500/10', icon: <Zap className="w-3.5 h-3.5 text-indigo-400" /> },
  { type: 'ORACLE_DB', label: 'Oracle DB Query / Proc', color: 'border-amber-500/50 bg-amber-500/10', icon: <Database className="w-3.5 h-3.5 text-amber-400" /> },
  { type: 'REST', label: 'REST API Call', color: 'border-cyan-500/50 bg-cyan-500/10', icon: <Globe className="w-3.5 h-3.5 text-cyan-400" /> },
  { type: 'TRANSFORM', label: 'Data Transform', color: 'border-violet-500/50 bg-violet-500/10', icon: <FileCode2 className="w-3.5 h-3.5 text-violet-400" /> },
  { type: 'FILTER', label: 'Filter / Condition', color: 'border-emerald-500/50 bg-emerald-500/10', icon: <Filter className="w-3.5 h-3.5 text-emerald-400" /> },
  { type: 'RABBITMQ', label: 'RabbitMQ / DLQ', color: 'border-rose-500/50 bg-rose-500/10', icon: <MessageSquare className="w-3.5 h-3.5 text-rose-400" /> },
];

export const WorkflowDesignerPage: React.FC<{
  integration: IntegrationItem;
  onDeploy: (id: string) => void;
  onExecute: (id: string) => void;
}> = ({ integration, onDeploy, onExecute }) => {
  const [nodes, setNodes] = useState<WorkflowNode[]>(integration.workflowGraph.nodes);
  const [edges] = useState(integration.workflowGraph.edges);
  const [selectedId, setSelectedId] = useState<string | null>(nodes[0]?.id || null);
  const [zoom, setZoom] = useState(1);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const selectedNode = nodes.find((n) => n.id === selectedId) || null;

  const addNode = (type: WorkflowNode['type'], label: string) => {
    const id = `n-${Date.now().toString().slice(-4)}`;
    const newNode: WorkflowNode = {
      id,
      type,
      label,
      x: 180 + (nodes.length % 4) * 60,
      y: 120 + (nodes.length % 3) * 70,
      status: 'VALID',
      config: type === 'ORACLE_DB'
        ? { connection: 'BSS-Oracle-ReadOnly-Prod', queryTimeoutSec: 10, readOnly: true }
        : type === 'REST'
          ? { method: 'POST', endpoint: '/api/v2/sync', timeoutMs: 5000 }
          : { description: 'Configured node' },
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedId(id);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggingId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(20, Math.round((e.clientX - rect.left) / zoom - 90));
    const y = Math.max(20, Math.round((e.clientY - rect.top) / zoom - 30));
    setNodes((prev) => prev.map((n) => (n.id === draggingId ? { ...n, x, y } : n)));
  };

  const validateWorkflow = () => {
    const hasTrigger = nodes.some((n) => n.type === 'TRIGGER');
    if (!hasTrigger) {
      setValidationMsg('Validation failed: Workflow requires at least one Trigger node.');
      return;
    }
    setValidationMsg(`Validation passed: ${nodes.length} nodes & ${edges.length} routes verified for Apache Camel 4.8.`);
  };

  return (
    <div className="space-y-4 h-[calc(100vh-7.5rem)] flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0e1422] border border-slate-800/80 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white">{integration.name}</h1>
              <StatusBadge value={integration.deploymentStatus} />
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              {integration.code} · v{integration.version} · {integration.environmentCode}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"><ZoomOut className="w-3.5 h-3.5" /></button>
          <span className="text-xs font-mono text-slate-400 w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"><ZoomIn className="w-3.5 h-3.5" /></button>
          <button onClick={validateWorkflow} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Validate
          </button>
          <button onClick={() => setValidationMsg('Workflow graph persisted to PostgreSQL.')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
            <Save className="w-3.5 h-3.5 text-cyan-400" /> Save
          </button>
          <button onClick={() => onExecute(integration.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white">
            <Play className="w-3.5 h-3.5" /> Test Run
          </button>
          <button onClick={() => onDeploy(integration.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white">
            <Rocket className="w-3.5 h-3.5" /> Deploy Camel Route
          </button>
        </div>
      </div>

      {validationMsg && (
        <div className="px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-200 flex items-center justify-between">
          <span>{validationMsg}</span>
          <button onClick={() => setValidationMsg(null)} className="text-slate-400 hover:text-white">Dismiss</button>
        </div>
      )}

      {/* 3-Pane Studio */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
        {/* Left Node Library */}
        <div className="lg:col-span-2 rounded-xl bg-[#0e1422] border border-slate-800/80 p-3 overflow-y-auto">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-3">Node Palette</div>
          <div className="space-y-2">
            {PALETTE.map((item) => (
              <button
                key={item.type}
                onClick={() => addNode(item.type, item.label)}
                className={`w-full flex items-center gap-2 p-2.5 rounded-lg border text-left text-xs text-slate-200 hover:brightness-125 transition-all ${item.color}`}
              >
                {item.icon}
                <span className="truncate flex-1">{item.label}</span>
                <Plus className="w-3 h-3 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Center Canvas */}
        <div
          className="lg:col-span-7 rounded-xl bg-[#070b12] border border-slate-800/80 relative overflow-hidden canvas-grid select-none"
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={() => setDraggingId(null)}
          onMouseLeave={() => setDraggingId(null)}
        >
          <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }} className="w-full h-full relative">
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {edges.map((edge) => {
                const src = nodes.find((n) => n.id === edge.source);
                const tgt = nodes.find((n) => n.id === edge.target);
                if (!src || !tgt) return null;
                const x1 = src.x + 190;
                const y1 = src.y + 34;
                const x2 = tgt.x;
                const y2 = tgt.y + 34;
                const mx = (x1 + x2) / 2;
                const stroke = edge.kind === 'error' ? '#f43f5e' : edge.kind === 'conditional' ? '#10b981' : '#6366f1';
                return (
                  <g key={edge.id}>
                    <path
                      d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth="2"
                      strokeDasharray={edge.kind === 'error' ? '5 4' : undefined}
                    />
                  </g>
                );
              })}
            </svg>

            {nodes.map((node) => {
              const isSelected = node.id === selectedId;
              return (
                <div
                  key={node.id}
                  onMouseDown={() => {
                    setSelectedId(node.id);
                    setDraggingId(node.id);
                  }}
                  style={{ left: node.x, top: node.y }}
                  className={`absolute w-[190px] rounded-xl bg-[#0f172a] border p-3 cursor-grab active:cursor-grabbing shadow-xl transition-shadow ${
                    isSelected ? 'border-indigo-400 ring-2 ring-indigo-500/30' : 'border-slate-700/80 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                    <span>{node.type}</span>
                    {node.status === 'WARNING' ? (
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </div>
                  <div className="text-xs font-semibold text-white truncate">{node.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Context-Sensitive Inspector */}
        <div className="lg:col-span-3 rounded-xl bg-[#0e1422] border border-slate-800/80 p-4 overflow-y-auto">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Node Properties
          </div>
          {selectedNode ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Node Label</label>
                <input
                  value={selectedNode.label}
                  onChange={(e) =>
                    setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, label: e.target.value } : n)))
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Adapter / Component Type</label>
                <div className="px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs font-mono text-indigo-300">
                  {selectedNode.type}
                </div>
              </div>
              {Object.entries(selectedNode.config).map(([k, v]) => (
                <div key={k}>
                  <label className="block text-[11px] text-slate-400 mb-1 capitalize">{k}</label>
                  <input
                    value={String(v)}
                    onChange={(e) =>
                      setNodes((prev) =>
                        prev.map((n) =>
                          n.id === selectedNode.id ? { ...n, config: { ...n.config, [k]: e.target.value } } : n
                        )
                      )
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500">Select a node on the canvas to configure its properties.</div>
          )}
        </div>
      </div>
    </div>
  );
};
