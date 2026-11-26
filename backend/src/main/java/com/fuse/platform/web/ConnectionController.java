package com.fuse.platform.web;

import com.fuse.platform.adapter.AdapterRegistryService;
import com.fuse.platform.adapter.FuseAdapter;
import com.fuse.platform.config.SecretCryptoService;
import com.fuse.platform.domain.Connection;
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
@RequestMapping("/api/v1/connections")
public class ConnectionController {

    private final FuseConfigStore store;
    private final SecretCryptoService cryptoService;
    private final AdapterRegistryService adapterRegistry;
    private final AuditService auditService;

    public ConnectionController(
            FuseConfigStore store,
            SecretCryptoService cryptoService,
            AdapterRegistryService adapterRegistry,
            AuditService auditService) {
        this.store = store;
        this.cryptoService = cryptoService;
        this.adapterRegistry = adapterRegistry;
        this.auditService = auditService;
    }

    public record ConnectionDto(
            UUID id, String name, String description, UUID applicationId,
            String adapterCode, String environmentCode, String endpointUrl,
            Map<String, Object> configJson, boolean hasSecrets,
            int timeoutMs, int maxPoolSize, boolean readOnly,
            String status, OffsetDateTime lastTestedAt, String lastTestStatus
    ) {}

    public record ConnectionCreateRequest(
            String name, String description, UUID applicationId,
            String adapterCode, String environmentCode, String endpointUrl,
            Map<String, Object> configJson, String secretsPlaintext,
            Integer timeoutMs, Integer maxPoolSize, Boolean readOnly
    ) {}

    private ConnectionDto toDto(Connection c) {
        return new ConnectionDto(
                c.getId(), c.getName(), c.getDescription(), c.getApplicationId(),
                c.getAdapterCode(), c.getEnvironmentCode(), c.getEndpointUrl(),
                c.getConfigJson(), c.getEncryptedSecrets() != null && !c.getEncryptedSecrets().isBlank(),
                c.getTimeoutMs(), c.getMaxPoolSize(), c.isReadOnly(),
                c.getStatus(), c.getLastTestedAt(), c.getLastTestStatus()
        );
    }

    @GetMapping
    public List<ConnectionDto> list() {
        return store.findAllConnections().stream().map(this::toDto).toList();
    }

    @PostMapping
    public ResponseEntity<ConnectionDto> create(@Valid @RequestBody ConnectionCreateRequest req) {
        Connection c = new Connection();
        c.setName(req.name());
        c.setDescription(req.description());
        c.setApplicationId(req.applicationId());
        c.setAdapterCode(req.adapterCode());
        c.setEnvironmentCode(req.environmentCode());
        c.setEndpointUrl(req.endpointUrl());
        c.setConfigJson(req.configJson() != null ? req.configJson() : Map.of());
        if (req.secretsPlaintext() != null && !req.secretsPlaintext().isBlank()) {
            c.setEncryptedSecrets(cryptoService.encrypt(req.secretsPlaintext()));
        }
        if (req.timeoutMs() != null) c.setTimeoutMs(req.timeoutMs());
        if (req.maxPoolSize() != null) c.setMaxPoolSize(req.maxPoolSize());
        if (req.readOnly() != null) c.setReadOnly(req.readOnly());

        Connection saved = store.saveConnection(c);
        auditService.record("CREATE", "CONNECTION", saved.getName(),
                Map.of("adapter", saved.getAdapterCode(), "source", store.getSourceType()));
        return ResponseEntity.ok(toDto(saved));
    }

    @PostMapping("/{id}/test")
    public ResponseEntity<FuseAdapter.AdapterTestResult> testConnection(@PathVariable UUID id) {
        return store.findConnectionById(id).map(conn -> {
            String decrypted = cryptoService.decrypt(conn.getEncryptedSecrets());
            FuseAdapter.AdapterTestResult result = adapterRegistry.testConnection(conn, decrypted);
            conn.setLastTestedAt(OffsetDateTime.now());
            conn.setLastTestStatus(result.status());
            store.saveConnection(conn);
            auditService.record("TEST_CONNECTION", "CONNECTION", id.toString(),
                    Map.of("status", result.status(), "success", result.success()));
            return ResponseEntity.ok(result);
        }).orElse(ResponseEntity.notFound().build());
    }
}
