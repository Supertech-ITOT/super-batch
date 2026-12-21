package com.supertech.acquisition.opcua.dto;

import java.time.LocalDateTime;

import lombok.Builder;

@Builder
public record OpcUaReadResponse(
        String nodeId,
        String browseName,
        String displayName,
        Object value,
        String dataType,
        String statusCode,
        LocalDateTime sourceTimestamp,
        LocalDateTime serverTimestamp) {

}
