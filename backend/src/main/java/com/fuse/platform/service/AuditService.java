package com.fuse.platform.service;

import com.fuse.platform.domain.AuditLog;
import com.fuse.platform.store.FuseConfigStore;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuditService {

    private final FuseConfigStore store;

    public AuditService(FuseConfigStore store) {
        this.store = store;
    }

    public void record(String action, String resourceType, String resourceId, Map<String, Object> details) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String actor = (auth != null && auth.isAuthenticated()) ? auth.getName() : "system";
        AuditLog log = new AuditLog();
        log.setActorUsername(actor);
        log.setAction(action);
        log.setResourceType(resourceType);
        log.setResourceId(resourceId);
        log.setDetails(details != null ? details : Map.of());
        store.saveAuditLog(log);
    }
}
