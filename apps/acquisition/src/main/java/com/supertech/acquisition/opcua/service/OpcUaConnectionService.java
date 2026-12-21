package com.supertech.acquisition.opcua.service;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;

public interface OpcUaConnectionService {
    OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request);

    boolean isClientAvailable(Long serverConfigId);

}
