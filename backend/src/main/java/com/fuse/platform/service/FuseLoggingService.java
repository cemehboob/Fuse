package com.fuse.platform.service;

import com.fuse.platform.domain.IntegrationLog;
import com.fuse.platform.store.FuseConfigStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Centralized, log-level-aware logging service for full orchestration traces
 * and adapter/HTTP request-response logging with automatic secret masking.
 */
@Service
public class FuseLoggingService {

    private static final Logger log = LoggerFactory.getLogger(FuseLoggingService.class);
    private static final Map<String, Integer> LEVEL_RANK = Map.of(
            "TRACE", 0, "DEBUG", 1, "INFO", 2, "WARN", 3, "ERROR", 4
    );
    private static final Pattern SENSITIVE_JSON_PATTERN = Pattern.compile(
            "(?i)\"(password|secret|token|apiKey|secretsPlaintext|encryptedSecrets|authorization)\"\\s*:\\s*\"[^\"]*\""
    );

    private final FuseConfigStore store;
    private volatile String persistLevel;
    private volatile boolean includePayloads;
    private final int maxPayloadChars;

    public FuseLoggingService(
            FuseConfigStore store,
            @Value("${fuse.logging.persist-level:INFO}") String persistLevel,
            @Value("${fuse.logging.include-payloads:true}") boolean includePayloads,
            @Value("${fuse.logging.max-payload-chars:8192}") int maxPayloadChars) {
        this.store = store;
        this.persistLevel = persistLevel.toUpperCase();
        this.includePayloads = includePayloads;
        this.maxPayloadChars = maxPayloadChars;
    }

    public String getPersistLevel() { return persistLevel; }
    public void setPersistLevel(String level) {
        if (LEVEL_RANK.containsKey(level.toUpperCase())) {
            this.persistLevel = level.toUpperCase();
        }
    }
    public boolean isIncludePayloads() { return includePayloads; }
    public void setIncludePayloads(boolean includePayloads) { this.includePayloads = includePayloads; }

    public boolean isLevelEnabled(String level) {
        return LEVEL_RANK.getOrDefault(level.toUpperCase(), 2) >= LEVEL_RANK.getOrDefault(persistLevel, 2);
    }

    public String sanitizePayload(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String masked = SENSITIVE_JSON_PATTERN.matcher(raw).replaceAll("\"$1\":\"********\"");
        if (masked.length() > maxPayloadChars) {
            return masked.substring(0, maxPayloadChars) + "...[TRUNCATED]";
        }
        return masked;
    }

    public void logEvent(
            String level,
            UUID executionId,
            String correlationId,
            String integrationCode,
            String adapterCode,
            String eventType,
            String message,
            String requestPayload,
            String responsePayload,
            Long durationMs) {
        String normalizedLevel = level.toUpperCase();
        String corr = (correlationId != null && !correlationId.isBlank()) ? correlationId : "system";
        MDC.put("correlationId", corr);

        try {
            String safeReq = includePayloads ? sanitizePayload(requestPayload) : "[PAYLOAD_LOGGING_DISABLED]";
            String safeRes = includePayloads ? sanitizePayload(responsePayload) : "[PAYLOAD_LOGGING_DISABLED]";

            switch (normalizedLevel) {
                case "ERROR" -> log.error("[{}] [{}] {} | req={} | res={}", eventType, adapterCode, message, safeReq, safeRes);
                case "WARN" -> log.warn("[{}] [{}] {}", eventType, adapterCode, message);
                case "DEBUG" -> log.debug("[{}] [{}] {} | req={} | res={}", eventType, adapterCode, message, safeReq, safeRes);
                case "TRACE" -> log.trace("[{}] [{}] {} | req={} | res={}", eventType, adapterCode, message, safeReq, safeRes);
                default -> log.info("[{}] [{}] {}", eventType, adapterCode, message);
            }

            if (isLevelEnabled(normalizedLevel)) {
                IntegrationLog entry = new IntegrationLog();
                entry.setExecutionId(executionId);
                entry.setCorrelationId(corr);
                entry.setIntegrationCode(integrationCode);
                entry.setAdapterCode(adapterCode);
                entry.setLogLevel(normalizedLevel);
                entry.setEventType(eventType);
                entry.setMessage(message);
                entry.setRequestPayload(safeReq);
                entry.setResponsePayload(safeRes);
                entry.setDurationMs(durationMs);
                store.saveIntegrationLog(entry);
            }
        } finally {
            MDC.remove("correlationId");
        }
    }
}
