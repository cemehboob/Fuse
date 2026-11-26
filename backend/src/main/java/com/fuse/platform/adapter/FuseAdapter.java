package com.fuse.platform.adapter;

import com.fuse.platform.domain.Connection;

/**
 * Standardized Service Provider Interface (SPI) for all built-in and custom adapters.
 */
public interface FuseAdapter {

    String getAdapterCode();

    AdapterTestResult testConnection(Connection connection, String decryptedSecretsJson);

    record AdapterTestResult(boolean success, String status, String message, long latencyMs) {}
}
