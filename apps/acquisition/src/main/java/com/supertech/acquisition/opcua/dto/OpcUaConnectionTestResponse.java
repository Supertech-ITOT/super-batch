package com.supertech.acquisition.opcua.dto;

import lombok.Builder;

@Builder
public record OpcUaConnectionTestResponse(
        Long serverConfigId,
        boolean connected,
        String message) {
}