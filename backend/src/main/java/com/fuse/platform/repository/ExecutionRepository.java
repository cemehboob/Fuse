package com.fuse.platform.repository;

import com.fuse.platform.domain.Execution;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ExecutionRepository extends JpaRepository<Execution, UUID> {
    List<Execution> findTop50ByOrderByStartedAtDesc();
}
