package com.fuse.platform.repository;

import com.fuse.platform.domain.Adapter;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface AdapterRepository extends JpaRepository<Adapter, UUID> {
    Optional<Adapter> findByCode(String code);
}
