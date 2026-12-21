package com.supertech.acquisition.opcua.mapper;

import java.time.LocalDateTime;
import org.springframework.stereotype.Component;
import com.supertech.acquisition.opcua.dto.OpcUaReadResponse;

@Component
public class OpcUaReadMapper {

    public OpcUaReadResponse toResponse(
            String nodeId,
            String browseName,
            String displayName,
            Object value,
            String dataType,
            String statusCode,
            LocalDateTime sourceTimestamp,
            LocalDateTime serverTimestamp) {
        return OpcUaReadResponse.builder()
                .nodeId(nodeId)
                .browseName(browseName)
                .displayName(displayName)
                .value(value)
                .dataType(dataType)
                .statusCode(statusCode)
                .sourceTimestamp(sourceTimestamp)
                .serverTimestamp(serverTimestamp)
                .build();
    }

}
