package com.supertech.acquisition.opcua.client;

import java.util.Set;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;

public interface OpcUaClientManager {

    OpcUaClient connect(OpcUaConnectionConfig config);

    OpcUaClient connectTemporary(OpcUaConnectionConfig config);

    void disconnect(Long serverConfigId);

    void disconnectTemporary(OpcUaClient client);

    OpcUaClient getClient(Long serverConfigId);

    boolean isConnected(Long serverConfigId);

    boolean isHealthy(Long serverConfigId);

    Set<Long> getConnectedServerIds();

    void disconnectAll();

}