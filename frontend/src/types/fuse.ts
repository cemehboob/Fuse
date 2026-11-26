export type NavSection =
  | 'dashboard'
  | 'applications'
  | 'adapters'
  | 'connections'
  | 'integrations'
  | 'designer'
  | 'transformations'
  | 'scheduler'
  | 'monitoring'
  | 'errors'
  | 'deployments'
  | 'users'
  | 'audit'
  | 'settings';

export interface AuthUser {
  username: string;
  fullName: string;
  role: string;
  token: string;
}

export interface ApplicationItem {
  id: string;
  code: string;
  name: string;
  description: string;
  appType: string;
  owner: string;
  environmentCode: string;
  version: string;
  supportedInterfaces: string[];
  authMethod: string;
  operationalStatus: string;
}

export interface AdapterItem {
  id: string;
  code: string;
  name: string;
  adapterType: string;
  version: string;
  description: string;
  supportedOperations: string[];
  builtin: boolean;
  status: string;
}

export interface ConnectionItem {
  id: string;
  name: string;
  description: string;
  applicationId?: string;
  adapterCode: string;
  environmentCode: string;
  endpointUrl: string;
  hasSecrets: boolean;
  timeoutMs: number;
  maxPoolSize: number;
  readOnly: boolean;
  status: string;
  lastTestedAt?: string;
  lastTestStatus?: string;
}

export interface WorkflowNode {
  id: string;
  type: 'TRIGGER' | 'ORACLE_DB' | 'REST' | 'SOAP' | 'TRANSFORM' | 'FILTER' | 'ROUTER' | 'RABBITMQ' | 'RETRY' | 'END';
  label: string;
  x: number;
  y: number;
  status: 'VALID' | 'ACTIVE' | 'WARNING' | 'ERROR';
  config: Record<string, string | number | boolean>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  kind?: 'default' | 'conditional' | 'error';
}

export interface IntegrationItem {
  id: string;
  code: string;
  name: string;
  description: string;
  integrationType: string;
  owner: string;
  version: number;
  environmentCode: string;
  triggerType: string;
  executionMode: string;
  scheduleCron?: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'RETIRED';
  deploymentStatus: 'NOT_DEPLOYED' | 'DEPLOYED' | 'FAILED';
  workflowGraph: {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
  };
}

export interface ExecutionItem {
  id: string;
  integrationId: string;
  integrationCode?: string;
  integrationVersion: number;
  correlationId: string;
  environmentCode: string;
  triggerType: string;
  status: 'COMPLETED' | 'FAILED' | 'RUNNING' | 'RETRYING';
  startedAt: string;
  durationMs: number;
  retryCount: number;
  errorMessage?: string;
}

export interface AuditLogItem {
  id: string;
  actorUsername: string;
  action: string;
  resourceType: string;
  resourceId: string;
  createdAt: string;
  details: Record<string, unknown>;
}

export interface IntegrationLogItem {
  id: string;
  correlationId: string;
  integrationCode?: string;
  adapterCode?: string;
  logLevel: 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
  eventType: string;
  message: string;
  requestPayload?: string;
  responsePayload?: string;
  durationMs?: number;
  createdAt: string;
}
