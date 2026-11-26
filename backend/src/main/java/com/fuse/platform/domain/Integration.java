package com.fuse.platform.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "integrations")
public class Integration {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(nullable = false, length = 128)
    private String name;

    private String description;

    @Column(name = "integration_type", nullable = false, length = 48)
    private String integrationType = "ORCHESTRATION";

    @Column(name = "source_app_id")
    private UUID sourceAppId;

    @Column(name = "target_app_id")
    private UUID targetAppId;

    @Column(nullable = false, length = 128)
    private String owner;

    @Column(nullable = false)
    private int version = 1;

    @Column(name = "environment_code", nullable = false, length = 32)
    private String environmentCode = "DEV";

    @Column(name = "trigger_type", nullable = false, length = 48)
    private String triggerType = "REST_API";

    @Column(name = "execution_mode", nullable = false, length = 32)
    private String executionMode = "SYNCHRONOUS";

    @Column(name = "schedule_cron", length = 128)
    private String scheduleCron;

    @Column(nullable = false, length = 32)
    private String status = "DRAFT";

    @Column(name = "deployment_status", nullable = false, length = 32)
    private String deploymentStatus = "NOT_DEPLOYED";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "workflow_graph", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> workflowGraph = Map.of("nodes", java.util.List.of(), "edges", java.util.List.of());

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "retry_policy", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> retryPolicy = Map.of("maxRetries", 3, "backoffMs", 1000, "exponential", true);

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    public UUID getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getIntegrationType() { return integrationType; }
    public void setIntegrationType(String integrationType) { this.integrationType = integrationType; }
    public UUID getSourceAppId() { return sourceAppId; }
    public void setSourceAppId(UUID sourceAppId) { this.sourceAppId = sourceAppId; }
    public UUID getTargetAppId() { return targetAppId; }
    public void setTargetAppId(UUID targetAppId) { this.targetAppId = targetAppId; }
    public String getOwner() { return owner; }
    public void setOwner(String owner) { this.owner = owner; }
    public int getVersion() { return version; }
    public void setVersion(int version) { this.version = version; }
    public String getEnvironmentCode() { return environmentCode; }
    public void setEnvironmentCode(String environmentCode) { this.environmentCode = environmentCode; }
    public String getTriggerType() { return triggerType; }
    public void setTriggerType(String triggerType) { this.triggerType = triggerType; }
    public String getExecutionMode() { return executionMode; }
    public void setExecutionMode(String executionMode) { this.executionMode = executionMode; }
    public String getScheduleCron() { return scheduleCron; }
    public void setScheduleCron(String scheduleCron) { this.scheduleCron = scheduleCron; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getDeploymentStatus() { return deploymentStatus; }
    public void setDeploymentStatus(String deploymentStatus) { this.deploymentStatus = deploymentStatus; }
    public Map<String, Object> getWorkflowGraph() { return workflowGraph; }
    public void setWorkflowGraph(Map<String, Object> workflowGraph) { this.workflowGraph = workflowGraph; }
    public Map<String, Object> getRetryPolicy() { return retryPolicy; }
    public void setRetryPolicy(Map<String, Object> retryPolicy) { this.retryPolicy = retryPolicy; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
