
package com.supertech.acquisition.opcua.client;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;
import org.eclipse.milo.opcua.stack.core.types.structured.ReferenceDescription;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.common.exception.BadRequestException;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;

import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
@RequiredArgsConstructor
public class OpcUaClientManager {

    private final OpcUaClientFactory opcUaClientFactory;
    private final Map<Long, OpcUaClient> clients = new ConcurrentHashMap<>();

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
            log.info("OPC UA connected. serverConfigId={}", serverConfigId);
            return client;
        } catch (Exception exception) {
            disconnectQuietly(client);
            log.error("OPC UA connection failed. serverConfigId={}", serverConfigId, exception);
            if (exception instanceof BadRequestException badRequestException) {
                throw badRequestException;
            }
            throw new BadRequestException("Failed to connect OPC UA server: " + exception.getMessage());
        }
    }

    public synchronized void disconnect(Long serverConfigId) {
        OpcUaClient client = clients.remove(serverConfigId);
        if (client == null) {
            return;
        }

        try {
            client.disconnect();
            log.info("OPC UA disconnected. serverConfigId={}", serverConfigId);
        } catch (Exception exception) {
            log.error("OPC UA disconnection failed. serverConfigId={}", serverConfigId, exception);
            throw new BadRequestException("Failed to disconnect OPC UA server: " + exception.getMessage());
        }
    }

    public OpcUaClient getClient(Long serverConfigId) {
        OpcUaClient client = clients.get(serverConfigId);
        if (client == null) {
            throw new BadRequestException("OPC UA client is not connected. serverConfigId=" + serverConfigId);
        }
        return client;
    }

    public boolean isConnected(Long serverConfigId) {
        return clients.containsKey(serverConfigId);
    }

    public List<OpcUaBrowseResponse> browse(Long serverConfigId) {
        try {
            OpcUaClient client = getClient(serverConfigId);
            NodeId objectsFolder = new NodeId(0, 85);
            List<ReferenceDescription> references = client.getAddressSpace().browse(objectsFolder);
            List<OpcUaBrowseResponse> result = new ArrayList<>();
            for (ReferenceDescription reference : references) {
                result.add(new OpcUaBrowseResponse(reference.getNodeId().toParseableString(),
                        reference.getBrowseName().getName()));
            }
            return result;

        } catch (BadRequestException exception) {
            throw exception;
        } catch (Exception exception) {
            log.error("OPC UA browse failed. serverConfigId={}", serverConfigId, exception);
            throw new BadRequestException("Failed to browse OPC UA server: " + exception.getMessage());
        }
    }

    private void disconnectQuietly(OpcUaClient client) {
        if (client == null) {
            return;
        }
        try {
            client.disconnect();
        } catch (Exception exception) {
            log.warn("Failed to disconnect OPC UA client", exception);
        }
    }

    @PreDestroy
    public void disconnectAll() {
        log.info("Disconnecting all OPC UA clients...");
        for (Long serverConfigId : clients.keySet()) {
            try {
                disconnect(serverConfigId);
            } catch (Exception exception) {
                log.error("Failed to disconnect OPC UA client. serverConfigId={}", serverConfigId, exception);
            }
        }
        log.info("OPC UA client shutdown completed.");
    }
}
