package com.fuse.platform.web;

import com.fuse.platform.domain.Application;
import com.fuse.platform.service.AuditService;
import com.fuse.platform.store.FuseConfigStore;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private final FuseConfigStore store;
    private final AuditService auditService;

    public ApplicationController(FuseConfigStore store, AuditService auditService) {
        this.store = store;
        this.auditService = auditService;
    }

    @GetMapping
    public List<Application> list() {
        return store.findAllApplications();
    }

    @PostMapping
    public ResponseEntity<Application> create(@Valid @RequestBody Application app) {
        Application saved = store.saveApplication(app);
        auditService.record("CREATE", "APPLICATION", saved.getCode(), Map.of("source", store.getSourceType()));
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (!store.deleteApplicationById(id)) return ResponseEntity.notFound().build();
        auditService.record("DELETE", "APPLICATION", id.toString(), Map.of());
        return ResponseEntity.noContent().build();
    }
}
