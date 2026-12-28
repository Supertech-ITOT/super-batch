package com.supertech.superbatch.plant.opcua.mapper;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.util.AesEncryptionUtil;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigAudit;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigRequest;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigResponse;
import com.supertech.superbatch.plant.opcua.entity.OpcUaServerConfig;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class OpcUaServerConfigMapper {
    private final AesEncryptionUtil aesEncryptionUtil;

    public OpcUaServerConfigResponse toResponse(OpcUaServerConfig config) {
        return OpcUaServerConfigResponse.builder()
                .id(config.getId())
                .name(config.getName())
                .endpointUrl(config.getEndpointUrl())
                .authenticationType(config.getAuthenticationType())
                .username(config.getUsername())
                .securityPolicy(config.getSecurityPolicy())
                .scanRate(config.getScanRate())
                .createdAt(config.getCreatedAt())
                .updatedAt(config.getUpdatedAt())
                .build();
    }

    public OpcUaServerConfig toEntity(OpcUaServerConfigRequest request) {
        String encryptedPassword = request.password() == null || request.password().isBlank()
                ? null
                : aesEncryptionUtil.encrypt(request.password());

        return OpcUaServerConfig.builder()
                .name(request.name())
                .endpointUrl(request.endpointUrl())
                .authenticationType(request.authenticationType())
                .username(request.username())
                .password(encryptedPassword)
                .securityPolicy(request.securityPolicy())
                .scanRate(request.scanRate() != null ? request.scanRate() : 1000)
                .build();
    }

    public void updateEntity(OpcUaServerConfig config, OpcUaServerConfigRequest request) {
        config.setName(request.name());
        config.setEndpointUrl(request.endpointUrl());
        config.setAuthenticationType(request.authenticationType());
        config.setUsername(request.username());
        if (request.password() != null && !request.password().isBlank()) {
            config.setPassword(aesEncryptionUtil.encrypt(request.password()));
        }
        config.setSecurityPolicy(request.securityPolicy());
        config.setScanRate(request.scanRate() != null ? request.scanRate() : 1000);
    }

    public OpcUaServerConfigAudit copy(OpcUaServerConfig config) {
        return OpcUaServerConfigAudit.builder()
                .id(config.getId())
                .name(config.getName())
                .endpointUrl(config.getEndpointUrl())
                .authenticationType(config.getAuthenticationType())
                .username(config.getUsername())
                .securityPolicy(config.getSecurityPolicy())
                .scanRate(config.getScanRate())
                .createdAt(config.getCreatedAt())
                .updatedAt(config.getUpdatedAt())
                .build();
    }

}
