package com.supertech.acquisition.opcua.dto;

import lombok.Builder;

@Builder
public record OpcUaBrowseResponse(
                String nodeId,
                String tagName) {
}