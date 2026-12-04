package com.supertech.superbatch.plant.tag.dto;

import com.supertech.superbatch.plant.tag.enums.TagDataType;

import lombok.Builder;

@Builder
public record TagResponse(
                Long id,
                String name,
                String tagName,
                String description,
                TagDataType dataType,
                Long controlModuleId,
                String controlModuleName,
                Long opcUaServerConfigId,
                String opcUaServerConfigName,
                String nodeId) {
}