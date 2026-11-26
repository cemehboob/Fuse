package com.fuse.platform.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "adapters")
public class Adapter {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String code;

    @Column(nullable = false, length = 128)
    private String name;

    @Column(name = "adapter_type", nullable = false, length = 48)
    private String adapterType;

    @Column(nullable = false, length = 32)
    private String version;

    private String description;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "config_schema", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> configSchema;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "supported_operations", columnDefinition = "jsonb", nullable = false)
    private List<String> supportedOperations;

    @Column(name = "is_builtin", nullable = false)
    private boolean builtin = true;

    @Column(nullable = false, length = 32)
    private String status = "ACTIVE";

    private String documentation;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public UUID getId() { return id; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public String getAdapterType() { return adapterType; }
    public String getVersion() { return version; }
    public String getDescription() { return description; }
    public Map<String, Object> getConfigSchema() { return configSchema; }
    public List<String> getSupportedOperations() { return supportedOperations; }
    public boolean isBuiltin() { return builtin; }
    public String getStatus() { return status; }
    public String getDocumentation() { return documentation; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
