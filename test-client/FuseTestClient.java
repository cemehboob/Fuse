import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * Standalone, Zero-Dependency Multi-Instance Test Client for Enterprise Integration Fuse.
 * Run directly with JDK 21 (no Maven required):
 *   java FuseTestClient.java --id=node-A --port=9001 --fuseUrl=http://localhost:8080 --integrationId=<UUID>
 *
 * Acts simultaneously as:
 *  1) RECEIVER: HTTP server listening on /receive and /status for routed responses in JSON, XML, SOAP, CSV, TEXT.
 *  2) REQUESTER: Sends concurrent multi-format requests (JSON, XML, SOAP, CSV, TEXT) to Fuse with X-Correlation-ID.
 */
public class FuseTestClient {

    public enum Format {
        JSON("application/json"),
        XML("application/xml"),
        SOAP("text/xml; charset=utf-8"),
        CSV("text/csv"),
        TEXT("text/plain");

        public final String contentType;
        Format(String contentType) { this.contentType = contentType; }
    }

    private final String instanceId;
    private final int port;
    private final String fuseUrl;
    private final String integrationId;
    private final String username;
    private final String password;
    private final String peerCallbackUrl;
    private final HttpClient httpClient;
    private final List<String> receivedMessages = new CopyOnWriteArrayList<>();
    private volatile String jwtToken = null;

    public FuseTestClient(String instanceId, int port, String fuseUrl, String integrationId,
                          String username, String password, String peerCallbackUrl) {
        this.instanceId = instanceId;
        this.port = port;
        this.fuseUrl = fuseUrl.endsWith("/") ? fuseUrl.substring(0, fuseUrl.length() - 1) : fuseUrl;
        this.integrationId = integrationId;
        this.username = username;
        this.password = password;
        this.peerCallbackUrl = peerCallbackUrl;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public void startReceiver() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());

        // Receiver endpoint: accepts JSON, XML, SOAP, CSV, TEXT routed back from Fuse
        server.createContext("/receive", exchange -> {
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "text/plain", "Method Not Allowed");
                return;
            }
            String reqContentType = exchange.getRequestHeaders().getFirst("Content-Type");
            String corrId = exchange.getRequestHeaders().getFirst("X-Correlation-ID");
            if (corrId == null) corrId = "corr-" + UUID.randomUUID().toString().substring(0, 8);
            String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);

            Format detected = detectFormat(reqContentType, body);
            String logEntry = String.format("[%s] [%s] RECEIVED (%s) corr=%s | bytes=%d | body=%s",
                    Instant.now(), instanceId, detected, corrId, body.length(),
                    body.replaceAll("\\s+", " "));
            receivedMessages.add(logEntry);
            System.out.println(logEntry);

            // Respond in the SAME format as the incoming request
            String ackPayload = buildPayload(detected, corrId, "ACK_FROM_" + instanceId);
            exchange.getResponseHeaders().set("X-Correlation-ID", corrId);
            exchange.getResponseHeaders().set("X-Receiver-Instance", instanceId);
            sendResponse(exchange, 200, detected.contentType, ackPayload);
        });

        // Status endpoint to inspect received messages on this instance
        server.createContext("/status", exchange -> {
            String summary = "Instance=" + instanceId + " | Port=" + port +
                    " | ReceivedCount=" + receivedMessages.size() + "\n" +
                    String.join("\n", receivedMessages);
            sendResponse(exchange, 200, "text/plain", summary);
        });

        server.start();
        System.out.printf("[%s] Receiver listening on http://localhost:%d/receive (Status: /status)%n", instanceId, port);
    }

    public void authenticate() {
        try {
            String loginJson = String.format("{\"username\":\"%s\",\"password\":\"%s\"}", username, password);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(fuseUrl + "/api/v1/auth/login"))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(loginJson))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() == 200 && res.body().contains("\"token\"")) {
                int idx = res.body().indexOf("\"token\":\"") + 9;
                int end = res.body().indexOf("\"", idx);
                this.jwtToken = res.body().substring(idx, end);
                System.out.printf("[%s] Authenticated with Fuse (%s)%n", instanceId, fuseUrl);
            } else {
                System.out.printf("[%s] Auth returned HTTP %d (will retry or run against open webhook)%n",
                        instanceId, res.statusCode());
            }
        } catch (Exception e) {
            System.out.printf("[%s] Could not reach Fuse auth at %s: %s%n", instanceId, fuseUrl, e.getMessage());
        }
    }

    public void sendBurstAllFormats() {
        for (Format fmt : Format.values()) {
            sendRequest(fmt);
        }
    }

    public void sendRequest(Format format) {
        String corrId = instanceId + "-" + format.name().toLowerCase() + "-" + UUID.randomUUID().toString().substring(0, 8);
        String payload = buildPayload(format, corrId, "REQUEST_FROM_" + instanceId);
        String targetUrl = fuseUrl + "/api/v1/integrations/" + integrationId + "/execute";

        // Wrap multi-format payload inside Fuse's execute envelope while preserving format metadata
        String envelope = String.format(
                "{\"sourceInstance\":\"%s\",\"replyTo\":\"%s\",\"format\":\"%s\",\"contentType\":\"%s\",\"payload\":%s}",
                instanceId, peerCallbackUrl, format.name(), format.contentType, quoteJson(payload)
        );

        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json")
                    .header("Accept", format.contentType)
                    .header("X-Correlation-ID", corrId)
                    .header("X-Instance-ID", instanceId)
                    .header("X-Payload-Format", format.name())
                    .POST(HttpRequest.BodyPublishers.ofString(envelope));

            if (jwtToken != null) {
                builder.header("Authorization", "Bearer " + jwtToken);
            }

            HttpResponse<String> res = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            System.out.printf("[%s] SENT (%s) corr=%s -> HTTP %d | Response: %s%n",
                    instanceId, format, corrId, res.statusCode(), res.body());
        } catch (Exception e) {
            System.out.printf("[%s] SEND FAILED (%s) corr=%s: %s%n", instanceId, format, corrId, e.getMessage());
        }
    }

    private static Format detectFormat(String contentType, String body) {
        String ct = contentType != null ? contentType.toLowerCase() : "";
        String trimmed = body != null ? body.trim() : "";
        if (ct.contains("soap") || trimmed.contains(":Envelope") || trimmed.contains("<Envelope")) return Format.SOAP;
        if (ct.contains("xml") || trimmed.startsWith("<")) return Format.XML;
        if (ct.contains("csv") || (trimmed.contains(",") && trimmed.contains("\n") && !trimmed.startsWith("{"))) return Format.CSV;
        if (ct.contains("json") || trimmed.startsWith("{") || trimmed.startsWith("[")) return Format.JSON;
        return Format.TEXT;
    }

    private String buildPayload(Format fmt, String corrId, String action) {
        return switch (fmt) {
            case JSON -> String.format(
                    "{\"instanceId\":\"%s\",\"correlationId\":\"%s\",\"action\":\"%s\",\"timestamp\":\"%s\"}",
                    instanceId, corrId, action, Instant.now());
            case XML -> String.format(
                    "<FuseMessage><InstanceId>%s</InstanceId><CorrelationId>%s</CorrelationId><Action>%s</Action></FuseMessage>",
                    instanceId, corrId, action);
            case SOAP -> String.format(
                    "<soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:fuse=\"http://fuse.local/ws\">" +
                    "<soapenv:Header><fuse:CorrelationId>%s</fuse:CorrelationId></soapenv:Header>" +
                    "<soapenv:Body><fuse:Message><fuse:InstanceId>%s</fuse:InstanceId><fuse:Action>%s</fuse:Action></fuse:Message></soapenv:Body>" +
                    "</soapenv:Envelope>", corrId, instanceId, action);
            case CSV -> String.format(
                    "instanceId,correlationId,action,timestamp\n%s,%s,%s,%s",
                    instanceId, corrId, action, Instant.now());
            case TEXT -> String.format(
                    "FUSE_TEXT_MSG | instance=%s | corr=%s | action=%s | ts=%s",
                    instanceId, corrId, action, Instant.now());
        };
    }

    private static String quoteJson(String s) {
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\"";
    }

    private static void sendResponse(HttpExchange exchange, int status, String contentType, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    public static void main(String[] args) throws Exception {
        Map<String, String> params = new java.util.HashMap<>();
        for (String arg : args) {
            if (arg.startsWith("--") && arg.contains("=")) {
                int eq = arg.indexOf('=');
                params.put(arg.substring(2, eq), arg.substring(eq + 1));
            }
        }

        String id = params.getOrDefault("id", "client-A");
        int port = Integer.parseInt(params.getOrDefault("port", "9001"));
        String fuseUrl = params.getOrDefault("fuseUrl", "http://localhost:8080");
        String integrationId = params.getOrDefault("integrationId", "00000000-0000-0000-0000-000000000001");
        String user = params.getOrDefault("user", "admin");
        String pass = params.getOrDefault("pass", "FuseAdmin!2026");
        String peerUrl = params.getOrDefault("peerUrl", "http://localhost:" + port + "/receive");
        int intervalSec = Integer.parseInt(params.getOrDefault("intervalSec", "10"));

        FuseTestClient client = new FuseTestClient(id, port, fuseUrl, integrationId, user, pass, peerUrl);
        client.startReceiver();
        client.authenticate();

        ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
        scheduler.scheduleAtFixedRate(client::sendBurstAllFormats, 2, intervalSec, TimeUnit.SECONDS);

        System.out.printf("[%s] Multi-format requester running every %ds (JSON, XML, SOAP, CSV, TEXT). Press Ctrl+C to stop.%n",
                id, intervalSec);
        Thread.currentThread().join();
    }
}
