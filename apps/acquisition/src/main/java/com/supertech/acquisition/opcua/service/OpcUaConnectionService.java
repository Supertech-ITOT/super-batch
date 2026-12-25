package com.supertech.acquisition.opcua.service;

import java.util.List;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.dto.OpcUaServerStatusResponse;

public interface OpcUaConnectionService {
    OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request);

    List<OpcUaConnectionConfig> getAvailableClients();

    List<OpcUaServerStatusResponse> getServerStatuses(List<Long> ids);

}
