package com.supertech.acquisition.opcua.dto;

import com.supertech.acquisition.opcua.enums.OpcUaAuthenticationType;
import com.supertech.acquisition.opcua.enums.OpcUaSecurityPolicy;

import lombok.Builder;

@Builder
public record OpcUaConnectionConfig(
        Long serverConfigId,
        String endpointUrl,
        OpcUaAuthenticationType authenticationType,
        String username,
        String password,
        OpcUaSecurityPolicy securityPolicy) {
}