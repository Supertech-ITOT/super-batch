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
        boolean historized = Boolean.TRUE.equals(request.isHistorized());
        return Tag.builder()
                .description(request.description())
                .tagName(request.tagName())
                .dataType(request.dataType())
                .controlModule(controlModule)
                .opcUaServerConfig(opcUaServerConfig)
                .nodeId(request.nodeId())
                .engineeringUnit(request.engineeringUnit())
                .isHistorized(historized)
                .loggingMode(historized ? request.loggingMode() : null)
                .loggingInterval(historized ? request.loggingInterval() : null)
                .deadbandValue(historized ? request.deadbandValue() : null)
                .deadbandType(historized ? request.deadbandType() : null)
                .trueStateText(historized ? request.trueStateText() : null)
                .falseStateText(historized ? request.falseStateText() : null)
                .build();
    }

    public void updateEntity(Tag tag, TagRequest request, ControlModule controlModule,
            OpcUaServerConfig opcUaServerConfig) {
        boolean historized = Boolean.TRUE.equals(request.isHistorized());
        tag.setDescription(request.description());
        tag.setTagName(request.tagName());
        tag.setDataType(request.dataType());
        tag.setControlModule(controlModule);
        tag.setOpcUaServerConfig(opcUaServerConfig);
        tag.setNodeId(request.nodeId());
        tag.setEngineeringUnit(request.engineeringUnit());
        tag.setHistorized(historized);
        tag.setLoggingMode(historized ? request.loggingMode() : null);
        tag.setLoggingInterval(historized ? request.loggingInterval() : null);
        tag.setDeadbandValue(historized ? request.deadbandValue() : null);
        tag.setDeadbandType(historized ? request.deadbandType() : null);
        tag.setTrueStateText(historized ? request.trueStateText() : null);;;
        tag.setFalseStateText(historized ? request.falseStateText() : null);
    }

    public TagResponse toResponse(Tag tag) {
        return TagResponse.builder()
                .id(tag.getId())
                .description(tag.getDescription())
                .tagName(tag.getTagName())
                .dataType(tag.getDataType())
                .controlModuleId(tag.getControlModule().getId())
                .controlModuleName(tag.getControlModule().getName())
                .opcUaServerConfigId(tag.getOpcUaServerConfig().getId())
                .opcUaServerConfigName(tag.getOpcUaServerConfig().getName())
                .nodeId(tag.getNodeId())
                .engineeringUnit(tag.getEngineeringUnit())
                .isHistorized(tag.isHistorized())
                .loggingMode(tag.getLoggingMode())
                .loggingInterval(tag.getLoggingInterval())
                .deadbandValue(tag.getDeadbandValue())
                .deadbandType(tag.getDeadbandType())
                .trueStateText(tag.getTrueStateText())
                .falseStateText(tag.getFalseStateText())
                .build();
    }

    public TagAudit copy(Tag tag) {
        return TagAudit.builder()
                .id(tag.getId())
                .description(tag.getDescription())
                .tagName(tag.getTagName())
                .dataType(tag.getDataType())
                .controlModuleId(tag.getControlModule().getId())
                .controlModuleName(tag.getControlModule().getName())
                .opcUaServerConfigId(tag.getOpcUaServerConfig().getId())
                .opcUaServerConfigName(tag.getOpcUaServerConfig().getName())
                .nodeId(tag.getNodeId())
                .engineeringUnit(tag.getEngineeringUnit())
                .isHistorized(tag.isHistorized())
                .loggingMode(tag.getLoggingMode())
                .loggingInterval(tag.getLoggingInterval())
                .deadbandValue(tag.getDeadbandValue())
                .deadbandType(tag.getDeadbandType())
                .trueStateText(tag.getTrueStateText())
                .falseStateText(tag.getFalseStateText())
                .build();
    }
}