package com.supertech.acquisition.opcua.service;

import java.util.List;

import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;

public interface OpcUaConnectionService {
    OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request);

    List<OpcUaBrowseResponse> getBrowse(Long serverConfigId);
}
