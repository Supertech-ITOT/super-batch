package com.supertech.superbatch.plant.tag.dto;

import com.supertech.superbatch.plant.tag.enums.TagDataType;

import jakarta.validation.constraints.*;
import lombok.Builder;

@Builder
public record TagRequest(

                @NotBlank(message = "Tag name is required") @Size(max = 255, message = "Tag name cannot exceed 255 characters") String name,

                @NotBlank(message = "Tag identifier is required") @Size(max = 255, message = "Tag identifier cannot exceed 255 characters") String tagName,

                @NotBlank(message = "Description is required") @Size(max = 500, message = "Description cannot exceed 500 characters") String description,

                @NotNull(message = "Tag data type is required") TagDataType dataType,

                @NotNull(message = "Control module is required") Long controlModuleId,

                @NotNull(message = "OPC UA server configuration is required") Long opcUaServerConfigId,

                @NotBlank(message = "OPC UA Node ID is required") @Size(max = 500, message = "Node ID cannot exceed 500 characters") String nodeId) {
}