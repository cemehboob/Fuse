-- Enterprise Integration Fuse - Initial PostgreSQL Schema (Phase 1)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Roles & Users (RBAC)
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(64) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    full_name VARCHAR(128) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id UUID NOT NULL REFERENCES roles(id),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    failed_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Environments
CREATE TABLE environments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(64) NOT NULL,
    description VARCHAR(255),
    is_production BOOLEAN NOT NULL DEFAULT FALSE,
    requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Application Registry
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    app_type VARCHAR(48) NOT NULL,
    owner VARCHAR(128) NOT NULL,
    environment_code VARCHAR(32) NOT NULL REFERENCES environments(code),
    version VARCHAR(32) NOT NULL DEFAULT '1.0.0',
    supported_interfaces JSONB NOT NULL DEFAULT '[]'::jsonb,
    auth_method VARCHAR(48) NOT NULL DEFAULT 'NONE',
    operational_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Adapter Registry
CREATE TABLE adapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    adapter_type VARCHAR(48) NOT NULL,
    version VARCHAR(32) NOT NULL DEFAULT '1.0.0',
    description TEXT,
    config_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    supported_operations JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_builtin BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    documentation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Connections (Secrets encrypted at rest via AES-256-GCM)
CREATE TABLE connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(128) NOT NULL,
    description TEXT,
    application_id UUID REFERENCES applications(id) ON DELETE SET NULL,
    adapter_code VARCHAR(64) NOT NULL REFERENCES adapters(code),
    environment_code VARCHAR(32) NOT NULL REFERENCES environments(code),
    endpoint_url VARCHAR(512),
    config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    encrypted_secrets TEXT,
    timeout_ms INT NOT NULL DEFAULT 10000,
    max_pool_size INT NOT NULL DEFAULT 10,
    read_only BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    last_tested_at TIMESTAMPTZ,
    last_test_status VARCHAR(32),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (name, environment_code)
);

-- 6. Integrations & Workflow Definitions
CREATE TABLE integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    integration_type VARCHAR(48) NOT NULL DEFAULT 'ORCHESTRATION',
    source_app_id UUID REFERENCES applications(id),
    target_app_id UUID REFERENCES applications(id),
    owner VARCHAR(128) NOT NULL,
    version INT NOT NULL DEFAULT 1,
    environment_code VARCHAR(32) NOT NULL REFERENCES environments(code),
    trigger_type VARCHAR(48) NOT NULL DEFAULT 'REST_API',
    execution_mode VARCHAR(32) NOT NULL DEFAULT 'SYNCHRONOUS',
    schedule_cron VARCHAR(128),
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    deployment_status VARCHAR(32) NOT NULL DEFAULT 'NOT_DEPLOYED',
    workflow_graph JSONB NOT NULL DEFAULT '{"nodes":[],"edges":[]}'::jsonb,
    retry_policy JSONB NOT NULL DEFAULT '{"maxRetries":3,"backoffMs":1000,"exponential":true}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Reusable Data Transformations
CREATE TABLE transformations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    source_format VARCHAR(24) NOT NULL DEFAULT 'JSON',
    target_format VARCHAR(24) NOT NULL DEFAULT 'JSON',
    source_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    target_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    mappings JSONB NOT NULL DEFAULT '[]'::jsonb,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Execution History & Step Traces
CREATE TABLE executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
    integration_version INT NOT NULL,
    correlation_id VARCHAR(128) NOT NULL,
    environment_code VARCHAR(32) NOT NULL,
    trigger_type VARCHAR(48) NOT NULL,
    status VARCHAR(32) NOT NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ,
    duration_ms BIGINT,
    retry_count INT NOT NULL DEFAULT 0,
    error_message TEXT,
    payload_summary JSONB
);

CREATE INDEX idx_executions_integration ON executions(integration_id, started_at DESC);
CREATE INDEX idx_executions_correlation ON executions(correlation_id);
CREATE INDEX idx_executions_status ON executions(status);

CREATE TABLE execution_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    execution_id UUID NOT NULL REFERENCES executions(id) ON DELETE CASCADE,
    node_id VARCHAR(64) NOT NULL,
    node_label VARCHAR(128) NOT NULL,
    node_type VARCHAR(48) NOT NULL,
    status VARCHAR(32) NOT NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ,
    duration_ms BIGINT,
    error_message TEXT,
    step_metadata JSONB DEFAULT '{}'::jsonb
);

-- 9. Immutable Audit Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_username VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    resource_type VARCHAR(64) NOT NULL,
    resource_id VARCHAR(128),
    details JSONB DEFAULT '{}'::jsonb,
    ip_address VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_created_at ON audit_logs(created_at DESC);

-- Seed Enterprise Roles
INSERT INTO roles (name, description, permissions) VALUES
('PLATFORM_ADMIN', 'Full platform administration, security, and production deployment', '["*"]'),
('INTEGRATION_ADMIN', 'Manage applications, connections, and deploy integrations', '["APP:*","CONN:*","INT:*","DEPLOY:*","MONITOR:READ"]'),
('INTEGRATION_DEVELOPER', 'Design workflows, transformations, and test in non-prod', '["APP:READ","CONN:READ","INT:WRITE","DESIGN:*","TEST:*"]'),
('INTEGRATION_OPERATOR', 'Execute, pause, retry, and replay integrations', '["INT:READ","EXEC:*","REPLAY:*","MONITOR:READ"]'),
('MONITORING_USER', 'Read-only access to dashboards, metrics, and execution traces', '["MONITOR:READ","EXEC:READ"]'),
('AUDITOR', 'Read-only access to audit logs, compliance, and configurations', '["AUDIT:READ","MONITOR:READ"]');

-- Seed Environments
INSERT INTO environments (code, name, description, is_production, requires_approval) VALUES
('DEV', 'Development', 'Local and sandbox integration development', FALSE, FALSE),
('TEST', 'Test / QA', 'Automated and integration testing environment', FALSE, FALSE),
('UAT', 'UAT', 'User acceptance testing with masked production data', FALSE, TRUE),
('STAGING', 'Staging', 'Pre-production mirror environment', FALSE, TRUE),
('PROD', 'Production', 'Live mission-critical enterprise production', TRUE, TRUE);

-- Seed Built-in Adapters
INSERT INTO adapters (code, name, adapter_type, version, description, supported_operations, config_schema) VALUES
('REST', 'REST / HTTP Adapter', 'REST', '1.0.0', 'Connect to RESTful APIs over HTTP/HTTPS with OAuth2, API Key, or Basic Auth.', '["GET","POST","PUT","PATCH","DELETE"]', '{"fields":["baseUrl","authType","headers","timeoutMs"]}'),
('ORACLE_DB', 'Oracle Database Adapter', 'DATABASE', '1.0.0', 'Non-invasive Oracle 10g/11g/12c/19c JDBC connector with read-only & pool caps.', '["SELECT","STORED_PROCEDURE","POLL_QUERY"]', '{"fields":["jdbcUrl","oracleVersion","username","readOnly","maxPoolSize","queryTimeoutSec"],"supportedVersions":["10g","11g","12c","19c"]}'),
('SOAP', 'SOAP / WSDL Adapter', 'SOAP', '1.0.0', 'Enterprise SOAP 1.1/1.2 connector with XXE protection and fault handling.', '["INVOKE_OPERATION","WSDL_VALIDATE"]', '{"fields":["wsdlUrl","soapVersion","operation","wsSecurity"]}'),
('FILE', 'Local / Network File Adapter', 'FILE', '1.0.0', 'Read, write, archive, and poll CSV, XML, JSON, and TXT files safely.', '["READ","WRITE","POLL","ARCHIVE"]', '{"fields":["directory","filePattern","archiveDir","duplicateCheck"]}'),
('RABBITMQ', 'RabbitMQ Messaging Adapter', 'MESSAGING', '1.0.0', 'Asynchronous AMQP 0-9-1 publisher and consumer with Dead-Letter Queue support.', '["PUBLISH","CONSUME","ACK"]', '{"fields":["exchange","queue","routingKey","deadLetterExchange"]}');

-- Seed Default Admin User (Password: FuseAdmin!2026 - BCrypt hash)
INSERT INTO users (username, email, full_name, password_hash, role_id)
SELECT 'admin', 'admin@fuse.local', 'Platform Administrator', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', id
FROM roles WHERE name = 'PLATFORM_ADMIN';
