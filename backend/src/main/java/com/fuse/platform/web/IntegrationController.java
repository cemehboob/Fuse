package com.fuse.platform.web;

import com.fuse.platform.domain.Execution;
import com.fuse.platform.domain.Integration;
import com.fuse.platform.runtime.CamelRouteService;
import com.fuse.platform.service.AuditService;
import com.fuse.platform.store.FuseConfigStore;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/integrations")
public class IntegrationController {

    private final FuseConfigStore store;
    private final CamelRouteService camelRouteService;
    private final AuditService auditService;

    public IntegrationController(
            FuseConfigStore store,
            CamelRouteService camelRouteService,
            AuditService auditService) {
        this.store = store;
        this.camelRouteService = camelRouteService;
        this.auditService = auditService;
    }

    @GetMapping
    public List<Integration> list() {
        return store.findAllIntegrations();
    }

    @PostMapping
    public ResponseEntity<Integration> create(@Valid @RequestBody Integration req) {
        Integration saved = store.saveIntegration(req);
        auditService.record("CREATE", "INTEGRATION", saved.getCode(), Map.of("source", store.getSourceType()));
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Integration> update(@PathVariable UUID id, @Valid @RequestBody Integration req) {
        return store.findIntegrationById(id).map(existing -> {
            existing.setName(req.getName());
            existing.setDescription(req.getDescription());
            existing.setWorkflowGraph(req.getWorkflowGraph());
            existing.setTriggerType(req.getTriggerType());
            existing.setExecutionMode(req.getExecutionMode());
            existing.setScheduleCron(req.getScheduleCron());
            existing.setRetryPolicy(req.getRetryPolicy());
            existing.setUpdatedAt(OffsetDateTime.now());
            Integration saved = store.saveIntegration(existing);
            auditService.record("UPDATE", "INTEGRATION", saved.getCode(), Map.of());
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/deploy")
    public ResponseEntity<Integration> deploy(@PathVariable UUID id) throws Exception {
        Integration deployed = camelRouteService.deployIntegration(id);
        auditService.record("DEPLOY", "INTEGRATION", id.toString(), Map.of("version", deployed.getVersion()));
        return ResponseEntity.ok(deployed);
    }

    @PostMapping("/{id}/execute")
    public ResponseEntity<Execution> execute(@PathVariable UUID id, @RequestBody(required = false) Map<String, Object> payload) {
        Execution exec = camelRouteService.executeIntegration(id, payload);
        auditService.record("EXECUTE", "INTEGRATION", id.toString(), Map.of("correlationId", exec.getCorrelationId()));
        return ResponseEntity.ok(exec);
    }
}
