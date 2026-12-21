package com.supertech.acquisition.opcua.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record OpcUaBrowseResponse(
                String nodeId,
                String browseName,
                String nodeClass,
                List<OpcUaBrowseResponse> children) {
}