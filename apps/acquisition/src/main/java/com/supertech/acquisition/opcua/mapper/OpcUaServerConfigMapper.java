package com.supertech.acquisition.opcua.mapper;

import org.springframework.stereotype.Component;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;

@Component
public class OpcUaServerConfigMapper {
    public OpcUaConnectionConfig toResponse(OpcUaServerConfig config) {
        return OpcUaConnectionConfig.builder()
                .serverConfigId(config.getId())
                .authenticationType(config.getAuthenticationType())
                .endpointUrl(config.getEndpointUrl())
                .securityPolicy(config.getSecurityPolicy())
                .username(config.getUsername())
                .password(config.getPassword())
                .build();
    }

    public OpcUaConnectionConfig toResponse(OpcUaConnectionTestRequest req) {
        return OpcUaConnectionConfig.builder()
                .authenticationType(req.authenticationType())
                .endpointUrl(req.endpointUrl())
                .securityPolicy(req.securityPolicy())
                .username(req.username())
                .password(req.password())
                .build();
    }

}
