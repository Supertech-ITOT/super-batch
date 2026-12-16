package com.supertech.acquisition.opcua.dto;

import lombok.Builder;

@Builder
public record OpcUaConnectionTestResponse(
                boolean connected,
                String message) {
}