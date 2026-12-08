package com.supertech.acquisition.opcua.client;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.springframework.stereotype.Component;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;
import org.eclipse.milo.opcua.stack.core.types.structured.ReferenceDescription;

@Component
@Slf4j
public class OpcUaClientManager {

    private final Map<Long, OpcUaClient> clients = new ConcurrentHashMap<>();

    public synchronized OpcUaClient connect(
            OpcUaConnectionConfig config) throws Exception {

        Long serverConfigId = config.serverConfigId();

        OpcUaClient existingClient = clients.get(serverConfigId);

        if (existingClient != null) {
            return existingClient;
        }

        if (!"NONE".equals(config.securityPolicy())) {
            throw new UnsupportedOperationException(
                    "Secure OPC UA connections are not implemented yet");
        }

        if (!"ANONYMOUS".equals(config.authenticationType())) {
            throw new UnsupportedOperationException(
                    "Username/password authentication is not implemented yet");
        }

        OpcUaClient client = null;

        try {
            // Create OPC UA client.
            // Automatically selects SecurityPolicy.None
            // and Anonymous authentication.
            client = OpcUaClient.create(config.endpointUrl());

            // Establish connection.
            client.connect();

            // Store connected client.
            clients.put(serverConfigId, client);

            log.info(
                    "Successfully connected to OPC UA server. serverConfigId={}",
                    serverConfigId);

            return client;

        } catch (Exception exception) {

            if (client != null) {
                try {
                    client.disconnect();
                } catch (Exception disconnectException) {
                    log.warn(
                            "Failed to disconnect OPC UA client after connection failure",
                            disconnectException);
                }
            }

            log.error(
                    "Failed to connect OPC UA server. serverConfigId={}",
                    serverConfigId,
                    exception);

            throw exception;
        }
    }

    public synchronized void disconnect(Long serverConfigId) {

        OpcUaClient client = clients.remove(serverConfigId);

        if (client == null) {
            return;
        }

        try {
            client.disconnect();

            log.info(
                    "Disconnected OPC UA server. serverConfigId={}",
                    serverConfigId);

        } catch (Exception exception) {
            log.error(
                    "Failed to disconnect OPC UA server. serverConfigId={}",
                    serverConfigId,
                    exception);

            throw new IllegalStateException(
                    "OPC UA disconnection failed", exception);
        }
    }

    public OpcUaClient getClient(Long serverConfigId) {

        OpcUaClient client = clients.get(serverConfigId);

        if (client == null) {
            throw new IllegalStateException(
                    "OPC UA client is not connected for serverConfigId: "
                            + serverConfigId);
        }

        return client;
    }

    public boolean isConnected(Long serverConfigId) {
        return clients.containsKey(serverConfigId);
    }

    @PreDestroy
    public void disconnectAll() {

        log.info("Disconnecting all OPC UA clients...");

        for (Long serverConfigId : clients.keySet().toArray(new Long[0])) {
            try {
                disconnect(serverConfigId);
            } catch (Exception exception) {
                log.error(
                        "Error disconnecting OPC UA client: {}",
                        serverConfigId,
                        exception);
            }
        }

        log.info("OPC UA client shutdown completed.");
    }

    public List<OpcUaBrowseResponse> browse(Long serverConfigId) throws Exception {

        OpcUaClient client = getClient(serverConfigId);

        List<OpcUaBrowseResponse> result = new ArrayList<>();

        NodeId objectsFolder = new NodeId(0, 85);

        List<ReferenceDescription> browseResult = client.getAddressSpace()
                .browse(objectsFolder);

        for (ReferenceDescription reference : browseResult) {

            result.add(new OpcUaBrowseResponse(
                    reference.getNodeId().toParseableString(),
                    reference.getBrowseName().getName()));
        }

        return result;
    }
}
