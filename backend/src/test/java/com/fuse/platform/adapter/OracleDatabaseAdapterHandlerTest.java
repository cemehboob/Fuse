package com.fuse.platform.adapter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fuse.platform.domain.Connection;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;

class OracleDatabaseAdapterHandlerTest {

    private final OracleDatabaseAdapterHandler handler = new OracleDatabaseAdapterHandler(new ObjectMapper());

    @Test
    void rejectsInvalidOracleJdbcUrl() {
        Connection conn = new Connection();
        conn.setAdapterCode("ORACLE_DB");
        conn.setEndpointUrl("jdbc:postgresql://localhost:5432/db");

        FuseAdapter.AdapterTestResult result = handler.testConnection(conn, null);
        assertFalse(result.success());
        assertEquals("INVALID_URL", result.status());
    }

    @Test
    void builds10gAnd19cPropertiesSafely() {
        Connection conn10g = new Connection();
        conn10g.setConfigJson(Map.of("username", "bss_ro", "oracleVersion", "10g"));
        conn10g.setTimeoutMs(6000);

        Properties p10 = handler.buildJdbcProperties(conn10g, "{\"password\":\"secret\"}", "10g");
        assertEquals("bss_ro", p10.getProperty("user"));
        assertEquals("secret", p10.getProperty("password"));
        assertEquals("false", p10.getProperty("oracle.jdbc.timezoneAsRegion"));
        assertEquals("6000", p10.getProperty("oracle.net.CONNECT_TIMEOUT"));

        Properties p19 = handler.buildJdbcProperties(conn10g, "{\"password\":\"secret\"}", "19c");
        assertNull(p19.getProperty("oracle.jdbc.timezoneAsRegion"));
    }
}
