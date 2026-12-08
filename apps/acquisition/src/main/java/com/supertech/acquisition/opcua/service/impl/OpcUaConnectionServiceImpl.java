package com.supertech.acquisition.opcua.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.supertech.acquisition.common.exception.BadRequestException;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.client.OpcUaConfigClient;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OpcUaConnectionServiceImpl implements OpcUaConnectionService {
    private final OpcUaClientManager opcUaClientManager;
    private final OpcUaConfigClient opcUaConfigClient;

    @Override
    public OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request) {
        return OpcUaConnectionTestResponse.builder()
                .serverConfigId(request.serverConfigId())
                .connected(false)
                .message("OPC UA client connection is not implemented yet")
                .build();
    }

    @Override
    public List<OpcUaBrowseResponse> getBrowse(Long serverConfigId) {
        OpcUaConnectionConfig config = opcUaConfigClient.getConfig(serverConfigId);
        try {
            opcUaClientManager.connect(config);
            return opcUaClientManager.browse(serverConfigId);
        } catch (Exception e) {
            throw new BadRequestException("Failed to browse OPC UA server: {}" + e);
        }
    }

}