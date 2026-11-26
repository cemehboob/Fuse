package com.fuse.platform.service;

import com.fuse.platform.domain.*;
import com.fuse.platform.store.FuseConfigStore;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class FuseLoggingServiceTest {

    @Test
    void masksSensitiveFieldsAndRespectsLogLevel() {
        FuseConfigStore stubStore = (FuseConfigStore) java.lang.reflect.Proxy.newProxyInstance(
                FuseConfigStore.class.getClassLoader(),
                new Class[]{FuseConfigStore.class},
                (proxy, method, args) -> {
                    if ("getSourceType".equals(method.getName())) return "file";
                    if (method.getReturnType().equals(Optional.class)) return Optional.empty();
                    if (method.getReturnType().equals(List.class)) return List.of();
                    return null;
                });

        FuseLoggingService service = new FuseLoggingService(stubStore, "INFO", true, 4096);

        assertFalse(service.isLevelEnabled("DEBUG"));
        assertTrue(service.isLevelEnabled("INFO"));
        assertTrue(service.isLevelEnabled("ERROR"));

        String masked = service.sanitizePayload("{\"username\":\"fuse_ro\",\"password\":\"OracleProd#2026\",\"token\":\"abc123\"}");
        assertNotNull(masked);
        assertFalse(masked.contains("OracleProd#2026"));
        assertFalse(masked.contains("abc123"));
        assertTrue(masked.contains("\"password\":\"********\""));
        assertTrue(masked.contains("\"token\":\"********\""));
    }
}
