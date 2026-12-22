package com.supertech.acquisition.opcua.service.impl;

import java.util.List;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.springframework.stereotype.Service;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.mapper.OpcUaServerConfigMapper;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class OpcUaConnectionServiceImpl implements OpcUaConnectionService {
    private final OpcUaServerConfigMapper configMapper;
    private final OpcUaClientManager clientManager;

    private final OpcUaServerConfigRepository opcUaServerConfigRepository;

    @Override
    public OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request) {
        OpcUaClient client = null;

        try {
            OpcUaConnectionConfig connectionConfig = configMapper.toResponse(request);
            client = clientManager.connectTemporary(connectionConfig);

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
                clientManager.disconnectTemporary(client);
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

    @Override
    public List<OpcUaConnectionConfig> getAvailableClients() {

        List<OpcUaServerConfig> configs = opcUaServerConfigRepository.findAllByDeletedFalse();

        log.info("Total active OPC UA configurations: {}", configs.size());

        configs.forEach(config -> log.info("ServerConfigId: {}, Connected: {}",
                config.getId(),
                clientManager.isConnected(config.getId())));

        return configs.stream()
                .map(configMapper::toResponse)
                .filter(config -> clientManager.isConnected(config.serverConfigId()))
                .toList();
    }

}
