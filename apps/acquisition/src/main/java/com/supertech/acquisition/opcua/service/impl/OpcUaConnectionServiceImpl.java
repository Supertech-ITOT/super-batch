package com.supertech.acquisition.opcua.service.impl;

import org.springframework.stereotype.Service;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OpcUaConnectionServiceImpl implements OpcUaConnectionService {

    @Override
    public OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request) {
        return OpcUaConnectionTestResponse.builder()
                .serverConfigId(request.serverConfigId())
                .connected(false)
                .message("OPC UA client connection is not implemented yet")
                .build();
    }
}