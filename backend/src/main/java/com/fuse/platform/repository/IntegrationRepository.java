package com.fuse.platform.repository;

import com.fuse.platform.domain.Integration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface IntegrationRepository extends JpaRepository<Integration, UUID> {
}
