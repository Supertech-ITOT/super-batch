package com.supertech.superbatch.plant.opcua.dto;

import java.time.LocalDateTime;

import com.supertech.superbatch.plant.opcua.enums.OpcUaAuthenticationType;
import com.supertech.superbatch.plant.opcua.enums.OpcUaSecurityPolicy;

import lombok.Builder;

@Builder
public record OpcUaServerConfigResponse(
        Long id,
        String name,
        String endpointUrl,
        OpcUaAuthenticationType authenticationType,
        String username,
        OpcUaSecurityPolicy securityPolicy,
        Integer scanRate,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
}