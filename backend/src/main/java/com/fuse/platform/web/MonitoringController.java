package com.fuse.platform.web;

import com.fuse.platform.domain.AuditLog;
import com.fuse.platform.domain.Execution;
import com.fuse.platform.domain.IntegrationLog;
import com.fuse.platform.service.FuseLoggingService;
import com.fuse.platform.store.FileConfigStore;
import com.fuse.platform.store.FuseConfigStore;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class MonitoringController {

    private final FuseConfigStore store;
    private final FuseLoggingService loggingService;

    public MonitoringController(FuseConfigStore store, FuseLoggingService loggingService) {
        this.store = store;
        this.loggingService = loggingService;
    }

    @GetMapping("/monitoring/summary")
    public Map<String, Object> summary() {
        List<Execution> recent = store.findTopExecutions();
        long failed = recent.stream().filter(e -> "FAILED".equals(e.getStatus())).count();
        long completed = recent.stream().filter(e -> "COMPLETED".equals(e.getStatus())).count();
        return Map.of(
                "configSource", store.getSourceType(),
                "applicationsCount", store.findAllApplications().size(),
                "connectionsCount", store.findAllConnections().size(),
                "integrationsCount", store.findAllIntegrations().size(),
                "executionsTotal", store.countExecutions(),
                "recentCompleted", completed,
                "recentFailed", failed
        );
    }

    @GetMapping("/executions")
    public List<Execution> executions() {
        return store.findTopExecutions();
    }

    @GetMapping("/audit-logs")
    public List<AuditLog> auditLogs() {
        return store.findTopAuditLogs();
    }

    @GetMapping("/logs")
    public List<IntegrationLog> integrationLogs(
            @RequestParam(required = false) String correlationId,
            @RequestParam(required = false) String level) {
        return store.findLogs(correlationId, level);
    }

    public record LogSettingsRequest(String persistLevel, Boolean includePayloads) {}

    @GetMapping("/settings/logging")
    public Map<String, Object> getLogSettings() {
        return Map.of(
                "persistLevel", loggingService.getPersistLevel(),
                "includePayloads", loggingService.isIncludePayloads()
        );
    }

    @PutMapping("/settings/logging")
    public Map<String, Object> updateLogSettings(@RequestBody LogSettingsRequest req) {
        if (req.persistLevel() != null) loggingService.setPersistLevel(req.persistLevel());
        if (req.includePayloads() != null) loggingService.setIncludePayloads(req.includePayloads());
        return getLogSettings();
    }

    @GetMapping("/settings/config-source")
    public Map<String, Object> getConfigSource() {
        String fileDir = (store instanceof FileConfigStore fcs) ? fcs.getConfigDir().toString() : "N/A (database mode)";
        return Map.of(
                "activeSource", store.getSourceType(),
                "fileConfigDir", fileDir,
                "supportedSources", List.of("database", "file"),
                "switchInstruction", "Set FUSE_CONFIG_SOURCE=file (with SPRING_PROFILES_ACTIVE=file) or FUSE_CONFIG_SOURCE=database and restart."
        );
    }
}
