package com.fuse.platform.store;

import com.fuse.platform.domain.*;
import com.fuse.platform.repository.*;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@ConditionalOnProperty(name = "fuse.config.source", havingValue = "database", matchIfMissing = true)
public class DatabaseConfigStore implements FuseConfigStore {

    private final UserRepository userRepo;
    private final ApplicationRepository appRepo;
    private final AdapterRepository adapterRepo;
    private final ConnectionRepository connRepo;
    private final IntegrationRepository intRepo;
    private final ExecutionRepository execRepo;
    private final AuditLogRepository auditRepo;
    private final IntegrationLogRepository logRepo;

    public DatabaseConfigStore(
            UserRepository userRepo,
            ApplicationRepository appRepo,
            AdapterRepository adapterRepo,
            ConnectionRepository connRepo,
            IntegrationRepository intRepo,
            ExecutionRepository execRepo,
            AuditLogRepository auditRepo,
            IntegrationLogRepository logRepo) {
        this.userRepo = userRepo;
        this.appRepo = appRepo;
        this.adapterRepo = adapterRepo;
        this.connRepo = connRepo;
        this.intRepo = intRepo;
        this.execRepo = execRepo;
        this.auditRepo = auditRepo;
        this.logRepo = logRepo;
    }

    @Override public String getSourceType() { return "database"; }
    @Override public Optional<User> findUserByUsername(String username) { return userRepo.findByUsername(username); }
    @Override public User saveUser(User user) { return userRepo.save(user); }
    @Override public List<Application> findAllApplications() { return appRepo.findAll(); }
    @Override public Application saveApplication(Application app) { return appRepo.save(app); }
    @Override public boolean deleteApplicationById(UUID id) {
        if (!appRepo.existsById(id)) return false;
        appRepo.deleteById(id);
        return true;
    }
    @Override public List<Adapter> findAllAdapters() { return adapterRepo.findAll(); }
    @Override public List<Connection> findAllConnections() { return connRepo.findAll(); }
    @Override public Optional<Connection> findConnectionById(UUID id) { return connRepo.findById(id); }
    @Override public Connection saveConnection(Connection conn) { return connRepo.save(conn); }
    @Override public List<Integration> findAllIntegrations() { return intRepo.findAll(); }
    @Override public Optional<Integration> findIntegrationById(UUID id) { return intRepo.findById(id); }
    @Override public Integration saveIntegration(Integration integration) { return intRepo.save(integration); }
    @Override public List<Execution> findTopExecutions() { return execRepo.findTop50ByOrderByStartedAtDesc(); }
    @Override public Execution saveExecution(Execution execution) { return execRepo.save(execution); }
    @Override public long countExecutions() { return execRepo.count(); }
    @Override public List<AuditLog> findTopAuditLogs() { return auditRepo.findTop100ByOrderByCreatedAtDesc(); }
    @Override public void saveAuditLog(AuditLog log) { auditRepo.save(log); }
    @Override public List<IntegrationLog> findLogs(String correlationId, String level) {
        if (correlationId != null && !correlationId.isBlank()) {
            return logRepo.findByCorrelationIdOrderByCreatedAtAsc(correlationId);
        }
        if (level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level)) {
            return logRepo.findTop100ByLogLevelOrderByCreatedAtDesc(level.toUpperCase());
        }
        return logRepo.findTop100ByOrderByCreatedAtDesc();
    }
    @Override public void saveIntegrationLog(IntegrationLog log) { logRepo.save(log); }
}
