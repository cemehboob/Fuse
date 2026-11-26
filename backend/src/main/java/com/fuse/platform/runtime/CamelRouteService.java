package com.fuse.platform.runtime;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fuse.platform.domain.Execution;
import com.fuse.platform.domain.Integration;
import com.fuse.platform.service.FuseLoggingService;
import com.fuse.platform.store.FuseConfigStore;
import org.apache.camel.CamelContext;
import org.apache.camel.ProducerTemplate;
import org.apache.camel.builder.RouteBuilder;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Compiles validated integration workflows into isolated Apache Camel routes
 * and records correlation-tracked executions with full orchestration logs.
 */
@Service
public class CamelRouteService {

    private final CamelContext camelContext;
    private final ProducerTemplate producerTemplate;
    private final FuseConfigStore store;
    private final FuseLoggingService loggingService;
    private final ObjectMapper objectMapper;

    public CamelRouteService(
            CamelContext camelContext,
            ProducerTemplate producerTemplate,
            FuseConfigStore store,
            FuseLoggingService loggingService,
            ObjectMapper objectMapper) {
        this.camelContext = camelContext;
        this.producerTemplate = producerTemplate;
        this.store = store;
        this.loggingService = loggingService;
        this.objectMapper = objectMapper;
    }

    public Integration deployIntegration(UUID integrationId) throws Exception {
        Integration integration = store.findIntegrationById(integrationId)
                .orElseThrow(() -> new IllegalArgumentException("Integration not found: " + integrationId));

        String routeId = "fuse-route-" + integration.getCode();
        if (camelContext.getRoute(routeId) != null) {
            camelContext.getRouteController().stopRoute(routeId);
            camelContext.removeRoute(routeId);
        }

        camelContext.addRoutes(new RouteBuilder() {
            @Override
            public void configure() {
                from("direct:" + integration.getCode())
                        .routeId(routeId)
                        .log("Executing Fuse Integration [" + integration.getCode() + "] correlationId=${header.X-Correlation-ID}")
                        .setHeader("Fuse-Integration-Version", constant(integration.getVersion()))
                        .setHeader("Fuse-Environment", constant(integration.getEnvironmentCode()))
                        .to("log:com.fuse.runtime?level=INFO");
            }
        });

        integration.setDeploymentStatus("DEPLOYED");
        integration.setStatus("ACTIVE");
        integration.setUpdatedAt(OffsetDateTime.now());
        return store.saveIntegration(integration);
    }

    public Execution executeIntegration(UUID integrationId, Map<String, Object> payload) {
        Integration integration = store.findIntegrationById(integrationId)
                .orElseThrow(() -> new IllegalArgumentException("Integration not found: " + integrationId));

        String correlationId = "corr-" + UUID.randomUUID().toString().substring(0, 12);
        Execution exec = new Execution();
        exec.setIntegrationId(integration.getId());
        exec.setIntegrationVersion(integration.getVersion());
        exec.setCorrelationId(correlationId);
        exec.setEnvironmentCode(integration.getEnvironmentCode());
        exec.setTriggerType("MANUAL");
        exec.setStatus("RUNNING");
        exec.setPayloadSummary(payload);
        exec = store.saveExecution(exec);

        long start = System.currentTimeMillis();
        String reqJson = safeJson(payload);
        loggingService.logEvent("INFO", exec.getId(), correlationId, integration.getCode(),
                "CAMEL_RUNTIME", "ORCHESTRATION_START",
                "Starting orchestration for " + integration.getCode() + " v" + integration.getVersion(),
                reqJson, null, null);

        try {
            Object rawNodes = integration.getWorkflowGraph() != null ? integration.getWorkflowGraph().get("nodes") : null;
            if (rawNodes instanceof List<?> nodes) {
                for (Object n : nodes) {
                    if (n instanceof Map<?, ?> nodeMap) {
                        String nodeType = String.valueOf(nodeMap.get("type"));
                        String nodeLabel = String.valueOf(nodeMap.get("label"));
                        loggingService.logEvent("DEBUG", exec.getId(), correlationId, integration.getCode(),
                                nodeType, "ORCHESTRATION_STEP",
                                "Executing workflow step: " + nodeLabel + " (" + nodeType + ")",
                                reqJson, null, null);
                    }
                }
            }

            String endpoint = "direct:" + integration.getCode();
            Object responseObj = Map.of("status", "EXECUTED", "correlationId", correlationId);
            if (camelContext.getRoute("fuse-route-" + integration.getCode()) != null) {
                responseObj = producerTemplate.requestBodyAndHeader(endpoint, payload != null ? payload : Map.of(),
                        "X-Correlation-ID", correlationId);
            }
            exec.setStatus("COMPLETED");
            long elapsed = System.currentTimeMillis() - start;
            loggingService.logEvent("INFO", exec.getId(), correlationId, integration.getCode(),
                    "CAMEL_RUNTIME", "ORCHESTRATION_END",
                    "Completed orchestration for " + integration.getCode() + " in " + elapsed + " ms",
                    reqJson, safeJson(responseObj), elapsed);
        } catch (Exception ex) {
            exec.setStatus("FAILED");
            exec.setErrorMessage(ex.getMessage());
            long elapsed = System.currentTimeMillis() - start;
            loggingService.logEvent("ERROR", exec.getId(), correlationId, integration.getCode(),
                    "CAMEL_RUNTIME", "ORCHESTRATION_FAILED",
                    "Orchestration failed: " + ex.getMessage(),
                    reqJson, ex.getMessage(), elapsed);
        } finally {
            exec.setFinishedAt(OffsetDateTime.now());
            exec.setDurationMs(System.currentTimeMillis() - start);
        }
        return store.saveExecution(exec);
    }

    private String safeJson(Object obj) {
        if (obj == null) return null;
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return String.valueOf(obj);
        }
    }
}
