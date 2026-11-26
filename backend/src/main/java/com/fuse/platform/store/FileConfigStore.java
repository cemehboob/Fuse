package com.fuse.platform.store;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fuse.platform.domain.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Zero-database file-based configuration and metadata store.
 * Persists applications, adapters, connections, integrations, executions,
 * and logs as human-readable JSON files in ${fuse.config.file-dir}.
 */
@Service
@ConditionalOnProperty(name = "fuse.config.source", havingValue = "file")
public class FileConfigStore implements FuseConfigStore {

    private final Path configDir;
    private final ObjectMapper mapper;

    private final List<User> users = new CopyOnWriteArrayList<>();
    private final List<Application> applications = new CopyOnWriteArrayList<>();
    private final List<Adapter> adapters = new CopyOnWriteArrayList<>();
    private final List<Connection> connections = new CopyOnWriteArrayList<>();
    private final List<Integration> integrations = new CopyOnWriteArrayList<>();
    private final List<Execution> executions = new CopyOnWriteArrayList<>();
    private final List<AuditLog> auditLogs = new CopyOnWriteArrayList<>();
    private final List<IntegrationLog> integrationLogs = new CopyOnWriteArrayList<>();

    public FileConfigStore(
            ObjectMapper objectMapper,
            @Value("${fuse.config.file-dir:./config}") String dir) {
        this.configDir = Path.of(dir);
        this.mapper = objectMapper.copy().enable(SerializationFeature.INDENT_OUTPUT);
        initStore();
    }

    private void initStore() {
        try {
            Files.createDirectories(configDir);
            loadOrSeed("users.json", users, new TypeReference<>() {}, this::seedUsers);
            loadOrSeed("applications.json", applications, new TypeReference<>() {}, List::of);
            loadOrSeed("adapters.json", adapters, new TypeReference<>() {}, this::seedAdapters);
            loadOrSeed("connections.json", connections, new TypeReference<>() {}, List::of);
            loadOrSeed("integrations.json", integrations, new TypeReference<>() {}, List::of);
            loadOrSeed("executions.json", executions, new TypeReference<>() {}, List::of);
            loadOrSeed("audit-logs.json", auditLogs, new TypeReference<>() {}, List::of);
            loadOrSeed("integration-logs.json", integrationLogs, new TypeReference<>() {}, List::of);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to initialize file-based config store at " + configDir, e);
        }
    }

    private <T> void loadOrSeed(String fileName, List<T> target, TypeReference<List<T>> typeRef,
                                java.util.function.Supplier<List<T>> seeder) throws IOException {
        Path file = configDir.resolve(fileName);
        if (Files.exists(file)) {
            List<T> loaded = mapper.readValue(file.toFile(), typeRef);
            target.addAll(loaded);
        } else {
            List<T> seeded = seeder.get();
            target.addAll(seeded);
            persist(fileName, target);
        }
    }

    private synchronized void persist(String fileName, Object data) {
        try {
            mapper.writeValue(configDir.resolve(fileName).toFile(), data);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to persist " + fileName, e);
        }
    }

    private List<User> seedUsers() {
        Role adminRole = new Role();
        adminRole.setName("PLATFORM_ADMIN");
        adminRole.setDescription("Full platform administration");
        adminRole.setPermissions(List.of("*"));

        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@fuse.local");
        admin.setFullName("Platform Administrator");
        admin.setPasswordHash(new BCryptPasswordEncoder().encode("FuseAdmin!2026"));
        admin.setRole(adminRole);
        return List.of(admin);
    }

    private List<Adapter> seedAdapters() {
        return List.of(
                createAdapter("REST", "REST / HTTP Adapter", "REST", List.of("GET", "POST", "PUT", "PATCH", "DELETE")),
                createAdapter("ORACLE_DB", "Oracle Database Adapter (10g/19c)", "DATABASE", List.of("SELECT", "STORED_PROCEDURE", "POLL_QUERY")),
                createAdapter("SOAP", "SOAP / WSDL Adapter", "SOAP", List.of("INVOKE_OPERATION", "WSDL_VALIDATE")),
                createAdapter("FILE", "Local / Network File Adapter", "FILE", List.of("READ", "WRITE", "POLL", "ARCHIVE")),
                createAdapter("RABBITMQ", "RabbitMQ Messaging Adapter", "MESSAGING", List.of("PUBLISH", "CONSUME", "ACK"))
        );
    }

    private Adapter createAdapter(String code, String name, String type, List<String> ops) {
        try {
            String json = mapper.writeValueAsString(Map.of(
                    "id", UUID.randomUUID().toString(),
                    "code", code,
                    "name", name,
                    "adapterType", type,
                    "version", "1.0.0",
                    "description", name + " (File-mode built-in)",
                    "supportedOperations", ops,
                    "configSchema", Map.of(),
                    "builtin", true,
                    "status", "ACTIVE"
            ));
            return mapper.readValue(json, Adapter.class);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @Override public String getSourceType() { return "file"; }
    public Path getConfigDir() { return configDir; }

    @Override
    public Optional<User> findUserByUsername(String username) {
        return users.stream().filter(u -> u.getUsername().equals(username)).findFirst();
    }

    @Override
    public User saveUser(User user) {
        users.removeIf(u -> u.getUsername().equals(user.getUsername()));
        users.add(user);
        persist("users.json", users);
        return user;
    }

    @Override public List<Application> findAllApplications() { return List.copyOf(applications); }

    @Override
    public Application saveApplication(Application app) {
        applications.removeIf(a -> Objects.equals(a.getCode(), app.getCode()));
        applications.add(app);
        persist("applications.json", applications);
        return app;
    }

    @Override
    public boolean deleteApplicationById(UUID id) {
        boolean removed = applications.removeIf(a -> Objects.equals(a.getId(), id));
        if (removed) persist("applications.json", applications);
        return removed;
    }

    @Override public List<Adapter> findAllAdapters() { return List.copyOf(adapters); }
    @Override public List<Connection> findAllConnections() { return List.copyOf(connections); }

    @Override
    public Optional<Connection> findConnectionById(UUID id) {
        return connections.stream().filter(c -> Objects.equals(c.getId(), id)).findFirst();
    }

    @Override
    public Connection saveConnection(Connection conn) {
        connections.removeIf(c -> Objects.equals(c.getName(), conn.getName()) && Objects.equals(c.getEnvironmentCode(), conn.getEnvironmentCode()));
        connections.add(conn);
        persist("connections.json", connections);
        return conn;
    }

    @Override public List<Integration> findAllIntegrations() { return List.copyOf(integrations); }

    @Override
    public Optional<Integration> findIntegrationById(UUID id) {
        return integrations.stream().filter(i -> Objects.equals(i.getId(), id)).findFirst();
    }

    @Override
    public Integration saveIntegration(Integration integration) {
        integrations.removeIf(i -> Objects.equals(i.getCode(), integration.getCode()));
        integrations.add(integration);
        persist("integrations.json", integrations);
        return integration;
    }

    @Override
    public List<Execution> findTopExecutions() {
        return executions.stream()
                .sorted(Comparator.comparing(Execution::getStartedAt).reversed())
                .limit(50)
                .toList();
    }

    @Override
    public Execution saveExecution(Execution execution) {
        executions.add(execution);
        persist("executions.json", executions);
        return execution;
    }

    @Override public long countExecutions() { return executions.size(); }

    @Override
    public List<AuditLog> findTopAuditLogs() {
        return auditLogs.stream()
                .sorted(Comparator.comparing(AuditLog::getCreatedAt).reversed())
                .limit(100)
                .toList();
    }

    @Override
    public void saveAuditLog(AuditLog log) {
        auditLogs.add(log);
        persist("audit-logs.json", auditLogs);
    }

    @Override
    public List<IntegrationLog> findLogs(String correlationId, String level) {
        return integrationLogs.stream()
                .filter(l -> correlationId == null || correlationId.isBlank() || correlationId.equals(l.getCorrelationId()))
                .filter(l -> level == null || level.isBlank() || "ALL".equalsIgnoreCase(level) || level.equalsIgnoreCase(l.getLogLevel()))
                .sorted(Comparator.comparing(IntegrationLog::getCreatedAt).reversed())
                .limit(100)
                .toList();
    }

    @Override
    public void saveIntegrationLog(IntegrationLog log) {
        integrationLogs.add(log);
        persist("integration-logs.json", integrationLogs);
    }
}
