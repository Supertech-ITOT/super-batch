package com.supertech.acquisition.opcua.dto;

public record OpcUaConnectionConfig(
        Long serverConfigId,
        String endpointUrl,
        String authenticationType,
        String username,
        String password,
        String securityPolicy) {
}