import type {
  AdapterItem,
  ApplicationItem,
  AuditLogItem,
  AuthUser,
  ConnectionItem,
  ExecutionItem,
  IntegrationItem,
  IntegrationLogItem,
} from '../types/fuse';

export const DEMO_APPS: ApplicationItem[] = [
  {
    id: 'app-1',
    code: 'BSS-ORACLE-CORE',
    name: 'Telecom Billing & BSS Core',
    description: 'Legacy Oracle 19c billing database & PL/SQL stored procedures',
    appType: 'BILLING',
    owner: 'Revenue Systems Team',
    environmentCode: 'PROD',
    version: '19.3.0',
    supportedInterfaces: ['JDBC', 'STORED_PROC'],
    authMethod: 'DB_WALLET',
    operationalStatus: 'ACTIVE',
  },
  {
    id: 'app-2',
    code: 'CRM-ENTERPRISE',
    name: 'Enterprise CRM Portal',
    description: 'Customer master & account lifecycle REST API',
    appType: 'CRM',
    owner: 'Customer Experience',
    environmentCode: 'PROD',
    version: '4.2.1',
    supportedInterfaces: ['REST', 'WEBHOOK'],
    authMethod: 'OAUTH2',
    operationalStatus: 'ACTIVE',
  },
  {
    id: 'app-3',
    code: 'PROVISION-SOAP',
    name: 'Network Provisioning Engine',
    description: 'Legacy SOAP 1.2 WSDL provisioning gateway',
    appType: 'PROVISIONING',
    owner: 'Core Network Ops',
    environmentCode: 'PROD',
    version: '2.8.0',
    supportedInterfaces: ['SOAP', 'XML'],
    authMethod: 'WS_SECURITY',
    operationalStatus: 'ACTIVE',
  },
  {
    id: 'app-4',
    code: 'ERP-FINANCE-GL',
    name: 'ERP General Ledger',
    description: 'Nightly SFTP CSV batch settlement & reconciliation',
    appType: 'ERP',
    owner: 'Finance IT',
    environmentCode: 'STAGING',
    version: '7.1.0',
    supportedInterfaces: ['SFTP', 'FILE'],
    authMethod: 'SSH_KEY',
    operationalStatus: 'ACTIVE',
  },
];

export const DEMO_ADAPTERS: AdapterItem[] = [
  {
    id: 'adp-1',
    code: 'REST',
    name: 'REST / HTTP Adapter',
    adapterType: 'REST',
    version: '1.0.0',
    description: 'Connect to RESTful APIs over HTTP/HTTPS with OAuth2, API Key, or Basic Auth.',
    supportedOperations: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    builtin: true,
    status: 'ACTIVE',
  },
  {
    id: 'adp-2',
    code: 'ORACLE_DB',
    name: 'Oracle Database Adapter',
    adapterType: 'DATABASE',
    version: '1.0.0',
    description: 'Non-invasive Oracle 10g/11g/12c/19c JDBC connector with read-only & pool caps.',
    supportedOperations: ['SELECT', 'STORED_PROCEDURE', 'POLL_QUERY'],
    builtin: true,
    status: 'ACTIVE',
  },
  {
    id: 'adp-3',
    code: 'SOAP',
    name: 'SOAP / WSDL Adapter',
    adapterType: 'SOAP',
    version: '1.0.0',
    description: 'Enterprise SOAP 1.1/1.2 connector with XXE protection and fault handling.',
    supportedOperations: ['INVOKE_OPERATION', 'WSDL_VALIDATE'],
    builtin: true,
    status: 'ACTIVE',
  },
  {
    id: 'adp-4',
    code: 'FILE',
    name: 'Local / Network File Adapter',
    adapterType: 'FILE',
    version: '1.0.0',
    description: 'Read, write, archive, and poll CSV, XML, JSON, and TXT files safely.',
    supportedOperations: ['READ', 'WRITE', 'POLL', 'ARCHIVE'],
    builtin: true,
    status: 'ACTIVE',
  },
  {
    id: 'adp-5',
    code: 'RABBITMQ',
    name: 'RabbitMQ Messaging Adapter',
    adapterType: 'MESSAGING',
    version: '1.0.0',
    description: 'Asynchronous AMQP 0-9-1 publisher and consumer with Dead-Letter Queue support.',
    supportedOperations: ['PUBLISH', 'CONSUME', 'ACK'],
    builtin: true,
    status: 'ACTIVE',
  },
];

export const DEMO_CONNECTIONS: ConnectionItem[] = [
  {
    id: 'conn-1',
    name: 'BSS-Oracle19c-ReadOnly-Prod',
    description: 'Oracle 19c read-only subscriber & invoice polling pool',
    applicationId: 'app-1',
    adapterCode: 'ORACLE_DB',
    environmentCode: 'PROD',
    endpointUrl: 'jdbc:oracle:thin:@//bss-db.internal:1521/BSSPROD',
    hasSecrets: true,
    timeoutMs: 8000,
    maxPoolSize: 12,
    readOnly: true,
    status: 'ACTIVE',
    lastTestedAt: '2026-11-26T13:55:00Z',
    lastTestStatus: 'CONNECTED',
  },
  {
    id: 'conn-1b',
    name: 'Legacy-Oracle10g-Billing-RO',
    description: 'Oracle 10g legacy billing archive (timezoneAsRegion=false)',
    applicationId: 'app-1',
    adapterCode: 'ORACLE_DB',
    environmentCode: 'PROD',
    endpointUrl: 'jdbc:oracle:thin:@legacy-ora10g.internal:1521:BSS10G',
    hasSecrets: true,
    timeoutMs: 10000,
    maxPoolSize: 6,
    readOnly: true,
    status: 'ACTIVE',
    lastTestedAt: '2026-11-26T13:50:00Z',
    lastTestStatus: 'CONNECTED',
  },
  {
    id: 'conn-2',
    name: 'CRM-Customer-REST-Prod',
    description: 'CRM OAuth2 client-credentials REST endpoint',
    applicationId: 'app-2',
    adapterCode: 'REST',
    environmentCode: 'PROD',
    endpointUrl: 'https://crm.internal.corp/api/v2',
    hasSecrets: true,
    timeoutMs: 5000,
    maxPoolSize: 20,
    readOnly: false,
    status: 'ACTIVE',
    lastTestedAt: '2026-11-26T13:58:00Z',
    lastTestStatus: 'CONNECTED',
  },
  {
    id: 'conn-3',
    name: 'Provisioning-SOAP-Gateway',
    description: 'WSDL endpoint for SIM & fiber activation',
    applicationId: 'app-3',
    adapterCode: 'SOAP',
    environmentCode: 'PROD',
    endpointUrl: 'https://prov.internal.corp/ws/ActivationService?wsdl',
    hasSecrets: true,
    timeoutMs: 12000,
    maxPoolSize: 8,
    readOnly: false,
    status: 'ACTIVE',
    lastTestedAt: '2026-11-26T13:40:00Z',
    lastTestStatus: 'CONNECTED',
  },
];

export const DEMO_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'int-1',
    code: 'CRM-TO-BSS-SYNC',
    name: 'CRM Customer -> BSS Oracle Sync',
    description: 'Validates CRM customer events, transforms schema, and invokes BSS stored procedure',
    integrationType: 'ORCHESTRATION',
    owner: 'Integration Architecture',
    version: 3,
    environmentCode: 'PROD',
    triggerType: 'WEBHOOK',
    executionMode: 'ASYNCHRONOUS',
    status: 'ACTIVE',
    deploymentStatus: 'DEPLOYED',
    workflowGraph: {
      nodes: [
        { id: 'n1', type: 'TRIGGER', label: 'CRM Webhook Trigger', x: 60, y: 150, status: 'ACTIVE', config: { path: '/hooks/crm/customer', method: 'POST' } },
        { id: 'n2', type: 'FILTER', label: 'Validate Active Tier', x: 300, y: 150, status: 'VALID', config: { field: 'status', operator: 'EQUALS', value: 'ACTIVE' } },
        { id: 'n3', type: 'TRANSFORM', label: 'CRM -> BSS Canonical', x: 540, y: 150, status: 'VALID', config: { template: 'CRM_TO_BSS_V3', format: 'JSON' } },
        { id: 'n4', type: 'ORACLE_DB', label: 'BSS Stored Proc', x: 790, y: 90, status: 'ACTIVE', config: { connection: 'BSS-Oracle-ReadOnly-Prod', procedure: 'PKG_CUST.UPSERT_ACCT', timeoutMs: 5000 } },
        { id: 'n5', type: 'RABBITMQ', label: 'Dead-Letter Queue', x: 790, y: 240, status: 'WARNING', config: { exchange: 'fuse.dlx', queue: 'crm.bss.dlq' } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2', kind: 'default' },
        { id: 'e2', source: 'n2', target: 'n3', kind: 'conditional', label: 'valid' },
        { id: 'e3', source: 'n3', target: 'n4', kind: 'default' },
        { id: 'e4', source: 'n4', target: 'n5', kind: 'error', label: 'on fault' },
      ],
    },
  },
  {
    id: 'int-2',
    code: 'NIGHTLY-GL-RECON',
    name: 'Nightly Billing -> ERP GL Batch',
    description: 'Polls Oracle settled invoices and generates ERP CSV settlement files',
    integrationType: 'BATCH',
    owner: 'Finance IT',
    version: 1,
    environmentCode: 'STAGING',
    triggerType: 'SCHEDULED',
    executionMode: 'BATCH',
    scheduleCron: '0 0 2 * * *',
    status: 'ACTIVE',
    deploymentStatus: 'DEPLOYED',
    workflowGraph: { nodes: [], edges: [] },
  },
];

export const DEMO_EXECUTIONS: ExecutionItem[] = [
  {
    id: 'ex-101',
    integrationId: 'int-1',
    integrationCode: 'CRM-TO-BSS-SYNC',
    integrationVersion: 3,
    correlationId: 'corr-8f91a2c401b2',
    environmentCode: 'PROD',
    triggerType: 'WEBHOOK',
    status: 'COMPLETED',
    startedAt: '2026-11-26T14:05:12Z',
    durationMs: 142,
    retryCount: 0,
  },
  {
    id: 'ex-102',
    integrationId: 'int-1',
    integrationCode: 'CRM-TO-BSS-SYNC',
    integrationVersion: 3,
    correlationId: 'corr-4b72e9d108a4',
    environmentCode: 'PROD',
    triggerType: 'WEBHOOK',
    status: 'FAILED',
    startedAt: '2026-11-26T14:02:49Z',
    durationMs: 5018,
    retryCount: 3,
    errorMessage: 'ORA-12170: TNS:Connect timeout occurred on BSS-Oracle-ReadOnly-Prod',
  },
  {
    id: 'ex-103',
    integrationId: 'int-2',
    integrationCode: 'NIGHTLY-GL-RECON',
    integrationVersion: 1,
    correlationId: 'corr-1c39d4e772f0',
    environmentCode: 'STAGING',
    triggerType: 'SCHEDULED',
    status: 'COMPLETED',
    startedAt: '2026-11-26T02:00:00Z',
    durationMs: 1840,
    retryCount: 0,
  },
];

export const DEMO_AUDITS: AuditLogItem[] = [
  {
    id: 'aud-1',
    actorUsername: 'admin',
    action: 'DEPLOY',
    resourceType: 'INTEGRATION',
    resourceId: 'CRM-TO-BSS-SYNC',
    createdAt: '2026-11-26T13:50:00Z',
    details: { version: 3, environment: 'PROD' },
  },
  {
    id: 'aud-2',
    actorUsername: 'admin',
    action: 'TEST_CONNECTION',
    resourceType: 'CONNECTION',
    resourceId: 'BSS-Oracle-ReadOnly-Prod',
    createdAt: '2026-11-26T13:45:10Z',
    details: { status: 'CONNECTED', latencyMs: 18 },
  },
];

class FuseApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    const res = await fetch(`/api/v1${path}`, { ...options, headers });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    if (res.status === 204) return undefined as T;
    return res.json();
  }

  async login(username: string, password: string): Promise<AuthUser> {
    return this.request<AuthUser>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  getApplications = () => this.request<ApplicationItem[]>('/applications');
  createApplication = (payload: Partial<ApplicationItem>) =>
    this.request<ApplicationItem>('/applications', { method: 'POST', body: JSON.stringify(payload) });

  getAdapters = () => this.request<AdapterItem[]>('/adapters');
  getConnections = () => this.request<ConnectionItem[]>('/connections');
  testConnection = (id: string) =>
    this.request<{ success: boolean; status: string; message: string; latencyMs: number }>(
      `/connections/${id}/test`,
      { method: 'POST' }
    );

  getIntegrations = () => this.request<IntegrationItem[]>('/integrations');
  deployIntegration = (id: string) =>
    this.request<IntegrationItem>(`/integrations/${id}/deploy`, { method: 'POST' });
  executeIntegration = (id: string, payload: Record<string, unknown> = {}) =>
    this.request<ExecutionItem>(`/integrations/${id}/execute`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

  getExecutions = () => this.request<ExecutionItem[]>('/executions');
  getAuditLogs = () => this.request<AuditLogItem[]>('/audit-logs');
  getIntegrationLogs = (level?: string) =>
    this.request<IntegrationLogItem[]>(level && level !== 'ALL' ? `/logs?level=${level}` : '/logs');
  updateLogSettings = (persistLevel: string, includePayloads: boolean) =>
    this.request<{ persistLevel: string; includePayloads: boolean }>('/settings/logging', {
      method: 'PUT',
      body: JSON.stringify({ persistLevel, includePayloads }),
    });
}

export const fuseApi = new FuseApiClient();
