package com.fuse.platform.repository;

import com.fuse.platform.domain.IntegrationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface IntegrationLogRepository extends JpaRepository<IntegrationLog, UUID> {
    List<IntegrationLog> findTop100ByOrderByCreatedAtDesc();
    List<IntegrationLog> findByCorrelationIdOrderByCreatedAtAsc(String correlationId);
    List<IntegrationLog> findTop100ByLogLevelOrderByCreatedAtDesc(String logLevel);
}
