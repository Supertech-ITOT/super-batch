package com.supertech.acquisition.opcua.client.impl;

import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.supertech.acquisition.common.exception.ResourceNotFoundException;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.client.OpcUaConfigClient;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class OpcUaConfigClientImpl implements OpcUaConfigClient {

    private final OpcUaServerConfigRepository opcUaServerConfigRepository;

    @Override
    public OpcUaConnectionConfig getConfig(Long serverConfigId) {
        OpcUaServerConfig opcUaServerConfig = opcUaServerConfigRepository.findById(serverConfigId)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA Server Config Not Found."));

        return OpcUaConnectionConfig
                .builder()
                .serverConfigId(serverConfigId)
                .endpointUrl(opcUaServerConfig.getEndpointUrl())
                .authenticationType(opcUaServerConfig.getAuthenticationType())
                .username(opcUaServerConfig.getUsername())
                .password(opcUaServerConfig.getPassword())
                .securityPolicy(opcUaServerConfig.getSecurityPolicy())
                .build();

    }

}