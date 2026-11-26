package com.fuse.platform.store;

import com.fuse.platform.domain.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Abstraction over configuration and operational metadata persistence,
 * allowing Enterprise Integration Fuse to run backed by PostgreSQL ('database')
 * or standalone local JSON files ('file') without any database dependency.
 */
public interface FuseConfigStore {

    String getSourceType();

    Optional<User> findUserByUsername(String username);
    User saveUser(User user);

    List<Application> findAllApplications();
    Application saveApplication(Application app);
    boolean deleteApplicationById(UUID id);

    List<Adapter> findAllAdapters();

    List<Connection> findAllConnections();
    Optional<Connection> findConnectionById(UUID id);
    Connection saveConnection(Connection conn);

    List<Integration> findAllIntegrations();
    Optional<Integration> findIntegrationById(UUID id);
    Integration saveIntegration(Integration integration);

    List<Execution> findTopExecutions();
    Execution saveExecution(Execution execution);
    long countExecutions();

    List<AuditLog> findTopAuditLogs();
    void saveAuditLog(AuditLog log);

    List<IntegrationLog> findLogs(String correlationId, String level);
    void saveIntegrationLog(IntegrationLog log);
}
