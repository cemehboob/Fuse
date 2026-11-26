package com.fuse.platform.repository;

import com.fuse.platform.domain.Connection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface ConnectionRepository extends JpaRepository<Connection, UUID> {
}
