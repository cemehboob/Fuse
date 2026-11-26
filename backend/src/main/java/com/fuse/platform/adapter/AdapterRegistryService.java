package com.fuse.platform.adapter;

import com.fuse.platform.domain.Connection;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdapterRegistryService {

    private final Map<String, FuseAdapter> handlers;

    public AdapterRegistryService(List<FuseAdapter> adapters) {
        this.handlers = adapters.stream()
                .collect(Collectors.toMap(FuseAdapter::getAdapterCode, Function.identity()));
    }

    public FuseAdapter.AdapterTestResult testConnection(Connection connection, String decryptedSecrets) {
        FuseAdapter handler = handlers.get(connection.getAdapterCode());
        if (handler != null) {
            return handler.testConnection(connection, decryptedSecrets);
        }
        if (connection.getEndpointUrl() == null || connection.getEndpointUrl().isBlank()) {
            return new FuseAdapter.AdapterTestResult(false, "INVALID_CONFIG", "Endpoint or host is required", 0);
        }
        return new FuseAdapter.AdapterTestResult(true, "VALIDATED",
                "Configuration validated for adapter " + connection.getAdapterCode(), 5);
    }
}
