package com.supertech.superbatch.plant.tag.dto;

import com.supertech.superbatch.plant.tag.enums.DeadbandType;
import com.supertech.superbatch.plant.tag.enums.LoggingMode;
import com.supertech.superbatch.plant.tag.enums.TagDataType;

import lombok.Builder;

@Builder
public record TagResponse(
                Long id,
                String description,
                String tagName,
                TagDataType dataType,
                Long controlModuleId,
                String controlModuleName,
                Long opcUaServerConfigId,
                String opcUaServerConfigName,
                String nodeId,
                String engineeringUnit,
                boolean isHistorized,
                LoggingMode loggingMode,
                Integer loggingInterval,
                Double deadbandValue,
                DeadbandType deadbandType,
                String trueStateText,
                String falseStateText) {
}