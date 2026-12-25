package com.supertech.acquisition.opcua.client.impl;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.eclipse.milo.opcua.stack.core.NodeIds;
import org.eclipse.milo.opcua.stack.core.types.builtin.DataValue;
import org.eclipse.milo.opcua.stack.core.types.enumerated.TimestampsToReturn;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.common.exception.BadRequestException;
import com.supertech.acquisition.opcua.client.OpcUaClientFactory;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.util.OpcUaErrorUtils;

import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
@RequiredArgsConstructor
public class OpcUaClientManagerImpl implements OpcUaClientManager {

    private final OpcUaClientFactory opcUaClientFactory;
    private final Map<Long, OpcUaClient> clients = new ConcurrentHashMap<>();

    @Override
    public synchronized OpcUaClient connect(OpcUaConnectionConfig config) {
        Long serverConfigId = config.serverConfigId();
        OpcUaClient existingClient = clients.get(serverConfigId);
        if (existingClient != null) {
            return existingClient;
        }
        OpcUaClient client = null;
        try {
            client = opcUaClientFactory.create(config);
            client.connect();
            clients.put(serverConfigId, client);
            log.info("[OPC UA] Connected | ID: {} | Endpoint: {}", serverConfigId, config.endpointUrl());
            return client;
        } catch (Exception exception) {
            disconnectQuietly(client);
            String reason = OpcUaErrorUtils.getErrorMessage(exception);
            if (exception instanceof BadRequestException badRequestException) {
                throw badRequestException;
            }
            throw new BadRequestException("Failed to connect OPC UA server: " + reason);
        }
    }

    @Override
    public synchronized void disconnect(Long serverConfigId) {
        OpcUaClient client = clients.remove(serverConfigId);
        if (client == null) {
            return;
        }

        try {
            client.disconnect();
            log.info("[OPC UA] Disconnected | ID: {}", serverConfigId);
        } catch (Exception exception) {
            log.warn("[OPC UA] Disconnect warning | ID: {} | Reason: {} (client removed)",
                    serverConfigId, OpcUaErrorUtils.getErrorMessage(exception));
        }
    }

    @Override
    public OpcUaClient connectTemporary(OpcUaConnectionConfig config) {
        OpcUaClient client = null;

        try {
            client = opcUaClientFactory.create(config);
            client.connect();
            log.info("[OPC UA] Temp connected | Endpoint: {}", config.endpointUrl());
            return client;
        } catch (Exception exception) {
            disconnectQuietly(client);
            String reason = OpcUaErrorUtils.getErrorMessage(exception);
            log.warn("[OPC UA] Temp connect failed | Endpoint: {} | Reason: {}", config.endpointUrl(), reason);
            if (exception instanceof BadRequestException badRequestException) {
                throw badRequestException;
            }

            throw new BadRequestException("Failed to connect OPC UA server: " + reason);
        }
    }

    @Override
    public void disconnectTemporary(OpcUaClient client) {
        if (client == null) {
            return;
        }

        try {
            client.disconnect();
            log.info("[OPC UA] Temp disconnected");
        } catch (Exception exception) {
            log.warn("[OPC UA] Temp disconnect failed | Reason: {}", OpcUaErrorUtils.getErrorMessage(exception));
            throw new BadRequestException("Failed to disconnect temporary OPC UA client: " + exception.getMessage());
        }
    }

    @Override
    public OpcUaClient getClient(Long serverConfigId) {
        OpcUaClient client = clients.get(serverConfigId);
        if (client == null) {
            throw new BadRequestException("OPC UA client is not connected. serverConfigId=" + serverConfigId);
        }
        return client;
    }

    @Override
    public boolean isConnected(Long serverConfigId) {
        return clients.containsKey(serverConfigId);
    }

    @Override
    public boolean isHealthy(Long serverConfigId) {
        OpcUaClient client = clients.get(serverConfigId);
        if (client == null) {
            return false;
        }
        try {
            DataValue value = client.readValue(0.0, TimestampsToReturn.Neither, NodeIds.Server_ServerStatus_State);
            return value != null && value.getStatusCode() != null && value.getStatusCode().isGood();
        } catch (Exception exception) {
            log.warn("[OPC UA] Health check failed | ID: {} | Reason: {}",
                    serverConfigId, OpcUaErrorUtils.getErrorMessage(exception));
            return false;
        }
    }

    @Override
    public Set<Long> getConnectedServerIds() {
        return Set.copyOf(clients.keySet());
    }

    private void disconnectQuietly(OpcUaClient client) {
        if (client == null) {
            return;
        }
        try {
            client.disconnect();
        } catch (Exception exception) {
            log.warn("[OPC UA] Cleanup disconnect failed | Reason: {}", OpcUaErrorUtils.getErrorMessage(exception));
        }
    }

    @Override
    @PreDestroy
    public void disconnectAll() {
        Set<Long> connectedIds = Set.copyOf(clients.keySet());
        log.info("[OPC UA] Shutdown started | Active clients: {}", connectedIds.size());
        for (Long serverConfigId : connectedIds) {
            try {
                disconnect(serverConfigId);
            } catch (Exception exception) {
                log.warn("[OPC UA] Shutdown disconnect failed | ID: {} | Reason: {}",
                        serverConfigId, OpcUaErrorUtils.getErrorMessage(exception));
            }
        }
        log.info("[OPC UA] Shutdown complete");
    }
}
