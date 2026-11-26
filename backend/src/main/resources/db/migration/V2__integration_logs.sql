-- V2: Orchestration & Adapter Request/Response Logs

CREATE TABLE integration_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    execution_id UUID REFERENCES executions(id) ON DELETE CASCADE,
    correlation_id VARCHAR(128) NOT NULL,
    integration_code VARCHAR(64),
    adapter_code VARCHAR(64),
    log_level VARCHAR(16) NOT NULL,
    event_type VARCHAR(48) NOT NULL,
    message TEXT NOT NULL,
    request_payload TEXT,
    response_payload TEXT,
    duration_ms BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_int_logs_correlation ON integration_logs(correlation_id, created_at ASC);
CREATE INDEX idx_int_logs_level ON integration_logs(log_level, created_at DESC);
