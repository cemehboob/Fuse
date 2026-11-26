package com.fuse.platform.security;

import com.fuse.platform.service.FuseLoggingService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

/**
 * Captures HTTP API requests and responses with X-Correlation-ID propagation
 * and logs them according to the configured Fuse log level.
 */
@Component
public class RequestResponseLoggingFilter extends OncePerRequestFilter {

    private final FuseLoggingService loggingService;

    public RequestResponseLoggingFilter(FuseLoggingService loggingService) {
        this.loggingService = loggingService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if (request.getRequestURI().startsWith("/actuator") || request.getRequestURI().startsWith("/api/v1/logs")) {
            filterChain.doFilter(request, response);
            return;
        }

        String correlationId = request.getHeader("X-Correlation-ID");
        if (correlationId == null || correlationId.isBlank()) {
            correlationId = "http-" + UUID.randomUUID().toString().substring(0, 12);
        }
        response.setHeader("X-Correlation-ID", correlationId);
        MDC.put("correlationId", correlationId);

        ContentCachingRequestWrapper reqWrapper = new ContentCachingRequestWrapper(request);
        ContentCachingResponseWrapper resWrapper = new ContentCachingResponseWrapper(response);
        long start = System.currentTimeMillis();

        try {
            filterChain.doFilter(reqWrapper, resWrapper);
        } finally {
            long duration = System.currentTimeMillis() - start;
            String reqBody = new String(reqWrapper.getContentAsByteArray(), StandardCharsets.UTF_8);
            String resBody = new String(resWrapper.getContentAsByteArray(), StandardCharsets.UTF_8);
            String level = resWrapper.getStatus() >= 500 ? "ERROR" : (resWrapper.getStatus() >= 400 ? "WARN" : "DEBUG");

            loggingService.logEvent(
                    level,
                    null,
                    correlationId,
                    null,
                    "HTTP_API",
                    "HTTP_REQUEST_RESPONSE",
                    request.getMethod() + " " + request.getRequestURI() + " -> HTTP " + resWrapper.getStatus(),
                    reqBody.isBlank() ? null : reqBody,
                    resBody.isBlank() ? null : resBody,
                    duration
            );
            resWrapper.copyBodyToResponse();
            MDC.remove("correlationId");
        }
    }
}
