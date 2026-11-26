package com.fuse.platform.store;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.fuse.platform.domain.Application;
import com.fuse.platform.domain.Connection;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileConfigStoreTest {

    @TempDir
    Path tempDir;

    @Test
    void bootsWithoutDatabaseAndPersistsConfigToJsonFiles() {
        ObjectMapper mapper = new ObjectMapper().registerModule(new JavaTimeModule());
        FileConfigStore store = new FileConfigStore(mapper, tempDir.toString());

        assertEquals("file", store.getSourceType());
        assertTrue(store.findUserByUsername("admin").isPresent());
        assertFalse(store.findAllAdapters().isEmpty());
        assertTrue(Files.exists(tempDir.resolve("adapters.json")));

        Application app = new Application();
        app.setCode("ORA-10G-BSS");
        app.setName("Legacy Oracle 10g BSS");
        app.setAppType("BILLING");
        app.setOwner("Revenue Ops");
        app.setEnvironmentCode("PROD");
        store.saveApplication(app);

        Connection conn = new Connection();
        conn.setName("Oracle19c-Prod");
        conn.setAdapterCode("ORACLE_DB");
        conn.setEnvironmentCode("PROD");
        conn.setEndpointUrl("jdbc:oracle:thin:@//db:1521/BSSPROD");
        store.saveConnection(conn);

        // Reload from disk to verify persistence without PostgreSQL
        FileConfigStore reloaded = new FileConfigStore(mapper, tempDir.toString());
        assertEquals(1, reloaded.findAllApplications().size());
        assertEquals("ORA-10G-BSS", reloaded.findAllApplications().get(0).getCode());
        assertEquals(1, reloaded.findAllConnections().size());
        assertEquals("Oracle19c-Prod", reloaded.findAllConnections().get(0).getName());
    }
}
