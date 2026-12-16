package com.supertech.acquisition.opcua.service.impl;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.springframework.stereotype.Service;
import com.supertech.acquisition.opcua.client.OpcUaClientFactory;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class OpcUaConnectionServiceImpl implements OpcUaConnectionService {
    private final OpcUaClientFactory opcUaClientFactory;

    @Override
    public OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request) {
        OpcUaClient client = null;
        try {
            client = opcUaClientFactory.create(request);
            client.connect();
            return OpcUaConnectionTestResponse.builder()
                    .connected(true)
                    .message("Successfully connected to OPC UA server")
                    .build();
        } catch (Exception exception) {
            log.error("OPC UA connection test failed", exception);
            return OpcUaConnectionTestResponse.builder()
                    .connected(false)
                    .message(getErrorMessage(exception))
                    .build();

        } finally {
            if (client != null) {
                try {
                    client.disconnect();
                } catch (Exception exception) {
                    log.warn("Failed to disconnect temporary OPC UA client", exception);
                }
            }
        }
    }

    private String getErrorMessage(Throwable exception) {
        Throwable cause = exception;
        while (cause.getCause() != null) {
            cause = cause.getCause();
        }
        String message = cause.getMessage();
        if (message == null || message.isBlank()) {
            return "OPC UA connection failed";
        }
        if (message.contains("description=")) {
            return message.substring(message.indexOf("description=") + 12).trim();
        }
        if (message.contains("message=")) {
            return message.substring(message.indexOf("message=") + 8).trim();
        }
        return message;
    }

}