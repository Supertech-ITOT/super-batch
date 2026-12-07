package com.supertech.acquisition.opcua.client.impl;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.supertech.acquisition.opcua.client.OpcUaConfigClient;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class OpcUaConfigClientImpl implements OpcUaConfigClient {

    private final RestClient backendRestClient;

    @Override
    public OpcUaConnectionConfig getConfig(Long serverConfigId) {

        OpcUaConnectionConfig config = backendRestClient
                .get()
                .uri("/internal/opcua/config/{id}", serverConfigId)
                .retrieve()
                .body(OpcUaConnectionConfig.class);

        if (config == null) {
            throw new IllegalStateException("Empty OPC UA configuration received from Main Backend");
        }

        return config;
    }
}