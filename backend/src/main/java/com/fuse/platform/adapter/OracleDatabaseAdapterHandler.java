package com.fuse.platform.adapter;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fuse.platform.domain.Connection;
import com.fuse.platform.service.FuseLoggingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.Map;
import java.util.Properties;

/**
 * Oracle Database Adapter supporting Oracle 10g, 11g, 12c, and 19c.
 * Enforces read-only safety, query timeouts, version-specific JDBC properties,
 * and log-level-aware request/response tracing.
 */
@Component
public class OracleDatabaseAdapterHandler implements FuseAdapter {

    private final ObjectMapper objectMapper;
    private final FuseLoggingService loggingService;

    public OracleDatabaseAdapterHandler(ObjectMapper objectMapper) {
        this(objectMapper, null);
    }

    @Autowired
    public OracleDatabaseAdapterHandler(ObjectMapper objectMapper, FuseLoggingService loggingService) {
        this.objectMapper = objectMapper;
        this.loggingService = loggingService;
    }

    @Override
    public String getAdapterCode() {
        return "ORACLE_DB";
    }

    @Override
    public AdapterTestResult testConnection(Connection connection, String decryptedSecretsJson) {
        long start = System.currentTimeMillis();
        String jdbcUrl = connection.getEndpointUrl();
        if (jdbcUrl == null || !jdbcUrl.startsWith("jdbc:oracle:")) {
            return new AdapterTestResult(false, "INVALID_URL",
                    "Oracle JDBC URL must start with jdbc:oracle:thin:@ (e.g. jdbc:oracle:thin:@//host:1521/SERVICE)", 0);
        }

        String oracleVersion = String.valueOf(
                connection.getConfigJson().getOrDefault("oracleVersion", "19c"));
        Properties props = buildJdbcProperties(connection, decryptedSecretsJson, oracleVersion);

        int timeoutSec = Math.max(2, connection.getTimeoutMs() / 1000);
        DriverManager.setLoginTimeout(timeoutSec);

        try (java.sql.Connection sqlConn = DriverManager.getConnection(jdbcUrl, props);
             Statement stmt = sqlConn.createStatement()) {
            sqlConn.setReadOnly(connection.isReadOnly());
            stmt.setQueryTimeout(timeoutSec);
            String sql = "SELECT BANNER FROM V$VERSION WHERE ROWNUM = 1";
            try (ResultSet rs = stmt.executeQuery(sql)) {
                String banner = rs.next() ? rs.getString(1) : "Oracle Connected";
                long latency = System.currentTimeMillis() - start;
                if (loggingService != null) {
                    loggingService.logEvent("DEBUG", null, "ora-" + connection.getId(), null, "ORACLE_DB",
                            "ADAPTER_REQUEST_RESPONSE", "Oracle " + oracleVersion + " testConnection succeeded",
                            "{\"jdbcUrl\":\"" + jdbcUrl + "\",\"sql\":\"" + sql + "\"}",
                            "{\"banner\":\"" + banner + "\"}", latency);
                }
                return new AdapterTestResult(true, "CONNECTED",
                        "Verified (" + oracleVersion + "): " + banner, latency);
            }
        } catch (Exception ex) {
            long latency = System.currentTimeMillis() - start;
            String hint = "10g".equalsIgnoreCase(oracleVersion)
                    ? " [10g Tip: verify SQLNET.ALLOWED_LOGON_VERSION_SERVER or use legacy ojdbc6/8 bridge if ORA-28040 occurs]"
                    : "";
            if (loggingService != null) {
                loggingService.logEvent("ERROR", null, "ora-" + connection.getId(), null, "ORACLE_DB",
                        "ADAPTER_ERROR", "Oracle " + oracleVersion + " connection failed: " + ex.getMessage(),
                        "{\"jdbcUrl\":\"" + jdbcUrl + "\"}", ex.getMessage(), latency);
            }
            return new AdapterTestResult(false, "UNREACHABLE", ex.getMessage() + hint, latency);
        }
    }

    Properties buildJdbcProperties(Connection connection, String decryptedSecretsJson, String oracleVersion) {
        Properties props = new Properties();
        Map<String, Object> cfg = connection.getConfigJson() != null ? connection.getConfigJson() : Map.of();

        if (cfg.containsKey("username")) {
            props.setProperty("user", String.valueOf(cfg.get("username")));
        }
        if (decryptedSecretsJson != null && !decryptedSecretsJson.isBlank()) {
            try {
                Map<String, String> secrets = objectMapper.readValue(
                        decryptedSecretsJson, new TypeReference<>() {});
                if (secrets.containsKey("username")) props.setProperty("user", secrets.get("username"));
                if (secrets.containsKey("password")) props.setProperty("password", secrets.get("password"));
            } catch (Exception ignored) {
                props.setProperty("password", decryptedSecretsJson);
            }
        }

        int timeoutMs = Math.max(2000, connection.getTimeoutMs());
        props.setProperty("oracle.net.CONNECT_TIMEOUT", String.valueOf(timeoutMs));
        props.setProperty("oracle.jdbc.ReadTimeout", String.valueOf(timeoutMs));
        props.setProperty("v$session.program", "EnterpriseIntegrationFuse");

        if ("10g".equalsIgnoreCase(oracleVersion)) {
            props.setProperty("oracle.jdbc.timezoneAsRegion", "false");
        }
        return props;
    }
}
