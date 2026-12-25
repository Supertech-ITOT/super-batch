package com.supertech.acquisition.opcua.dto;

import lombok.Builder;

@Builder
public record OpcUaServerStatusResponse(
        Long serverConfigId,
        boolean connected) {
}
