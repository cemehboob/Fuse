package com.fuse.platform.adapter;

import com.fuse.platform.domain.Connection;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Component
public class RestAdapterHandler implements FuseAdapter {

    @Override
    public String getAdapterCode() {
        return "REST";
    }

    @Override
    public AdapterTestResult testConnection(Connection connection, String decryptedSecretsJson) {
        long start = System.currentTimeMillis();
        String url = connection.getEndpointUrl();
        if (url == null || (!url.startsWith("http://") && !url.startsWith("https://"))) {
            return new AdapterTestResult(false, "INVALID_URL", "Endpoint URL must use http:// or https://", 0);
        }
        try {
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofMillis(Math.min(connection.getTimeoutMs(), 10000)))
                    .build();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofMillis(Math.min(connection.getTimeoutMs(), 10000)))
                    .method("HEAD", HttpRequest.BodyPublishers.noBody())
                    .build();
            HttpResponse<Void> response = client.send(request, HttpResponse.BodyHandlers.discarding());
            long latency = System.currentTimeMillis() - start;
            boolean ok = response.statusCode() < 500;
            return new AdapterTestResult(ok, ok ? "CONNECTED" : "ERROR",
                    "HTTP " + response.statusCode() + " received", latency);
        } catch (Exception ex) {
            long latency = System.currentTimeMillis() - start;
            return new AdapterTestResult(false, "UNREACHABLE", ex.getMessage(), latency);
        }
    }
}
