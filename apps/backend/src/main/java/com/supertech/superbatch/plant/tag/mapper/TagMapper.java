package com.supertech.superbatch.plant.tag.mapper;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.opcua.entity.OpcUaServerConfig;
import com.supertech.superbatch.plant.tag.dto.TagAudit;
import com.supertech.superbatch.plant.tag.dto.TagRequest;
import com.supertech.superbatch.plant.tag.dto.TagResponse;
import com.supertech.superbatch.plant.tag.entity.Tag;

@Component
public class TagMapper {

    public Tag toEntity(TagRequest request, ControlModule controlModule, OpcUaServerConfig opcUaServerConfig) {
        return Tag.builder()
                .name(request.name())
                .tagName(request.tagName())
                .description(request.description())
                .dataType(request.dataType())
                .controlModule(controlModule)
                .opcUaServerConfig(opcUaServerConfig)
                .nodeId(request.nodeId())
                .build();
    }

    public void updateEntity(Tag tag, TagRequest request, ControlModule controlModule,
            OpcUaServerConfig opcUaServerConfig) {
        tag.setName(request.name());
        tag.setTagName(request.tagName());
        tag.setDescription(request.description());
        tag.setDataType(request.dataType());
        tag.setControlModule(controlModule);
        tag.setOpcUaServerConfig(opcUaServerConfig);
        tag.setNodeId(request.nodeId());
    }

    public TagResponse toResponse(Tag tag) {
        return TagResponse.builder()
                .id(tag.getId())
                .name(tag.getName())
                .tagName(tag.getTagName())
                .description(tag.getDescription())
                .dataType(tag.getDataType())
                .controlModuleId(tag.getControlModule().getId())
                .controlModuleName(tag.getControlModule().getName())
                .opcUaServerConfigId(tag.getOpcUaServerConfig().getId())
                .opcUaServerConfigName(tag.getOpcUaServerConfig().getName())
                .nodeId(tag.getNodeId())
                .build();
    }

    public TagAudit copy(Tag tag) {
        return TagAudit.builder()
                .id(tag.getId())
                .name(tag.getName())
                .tagName(tag.getTagName())
                .description(tag.getDescription())
                .dataType(tag.getDataType())
                .controlModuleId(tag.getControlModule().getId())
                .controlModuleName(tag.getControlModule().getName())
                .opcUaServerConfigId(tag.getOpcUaServerConfig().getId())
                .opcUaServerConfigName(tag.getOpcUaServerConfig().getName())
                .nodeId(tag.getNodeId())
                .build();
    }
}