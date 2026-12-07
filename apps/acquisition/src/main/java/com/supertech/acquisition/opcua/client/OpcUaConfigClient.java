package com.supertech.acquisition.opcua.client;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;

public interface OpcUaConfigClient {

    OpcUaConnectionConfig getConfig(Long serverConfigId);
}