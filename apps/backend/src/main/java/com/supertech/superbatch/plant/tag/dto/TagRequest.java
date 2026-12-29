package com.supertech.superbatch.plant.tag.dto;

import com.supertech.superbatch.plant.tag.enums.DeadbandType;
import com.supertech.superbatch.plant.tag.enums.LoggingMode;
import com.supertech.superbatch.plant.tag.enums.TagDataType;

import jakarta.validation.constraints.*;
import lombok.Builder;

@Builder
public record TagRequest(

                @NotBlank(message = "Tag description is required") @Size(max = 255, message = "Tag description cannot exceed 255 characters") String description,

                @NotBlank(message = "Tag identifier is required") @Size(max = 255, message = "Tag identifier cannot exceed 255 characters") String tagName,

                @NotNull(message = "Tag data type is required") TagDataType dataType,

                @NotNull(message = "Control module is required") Long controlModuleId,

                @NotNull(message = "OPC UA server configuration is required") Long opcUaServerConfigId,

                @NotBlank(message = "OPC UA Node ID is required") @Size(max = 500, message = "Node ID cannot exceed 500 characters") String nodeId,

                @Size(max = 100, message = "Engineering unit cannot exceed 100 characters") String engineeringUnit,

                Boolean isHistorized,

                LoggingMode loggingMode,

                Integer loggingInterval,

                Double deadbandValue,

                DeadbandType deadbandType,

                @Size(max = 255, message = "True state text cannot exceed 255 characters") String trueStateText,

                @Size(max = 255, message = "False state text cannot exceed 255 characters") String falseStateText) {
}