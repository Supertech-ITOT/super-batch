package com.supertech.acquisition.opcua.mapper;

import java.time.LocalDateTime;
import java.time.ZoneId;

import org.eclipse.milo.opcua.stack.core.types.builtin.DateTime;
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
            DateTime sourceTimestamp,
            DateTime serverTimestamp) {
        return OpcUaReadResponse.builder()
                .nodeId(nodeId)
                .browseName(browseName)
                .displayName(displayName)
                .value(value)
                .dataType(dataType)
                .statusCode(statusCode)
                .sourceTimestamp(toLocalDateTime(sourceTimestamp))
                .serverTimestamp(toLocalDateTime(serverTimestamp))
                .build();
    }

    private LocalDateTime toLocalDateTime(DateTime dateTime) {

        if (dateTime == null) {
            return null;
        }

        return dateTime.getJavaDate()
                .toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDateTime();
    }

}
