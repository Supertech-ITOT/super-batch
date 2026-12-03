package com.supertech.superbatch.plant.tag.mapper;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.tag.dto.TagAudit;
import com.supertech.superbatch.plant.tag.dto.TagRequest;
import com.supertech.superbatch.plant.tag.dto.TagResponse;
import com.supertech.superbatch.plant.tag.entity.Tag;

@Component
public class TagMapper {

    public Tag toEntity(TagRequest request, ControlModule controlModule) {
        return Tag.builder()
                .name(request.name())
                .tagName(request.tagName())
                .description(request.description())
                .dataType(request.dataType())
                .controlModule(controlModule)
                .build();
    }

    public void updateEntity(Tag tag, TagRequest request, ControlModule controlModule) {
        tag.setName(request.name());
        tag.setTagName(request.tagName());
        tag.setDescription(request.description());
        tag.setDataType(request.dataType());
        tag.setControlModule(controlModule);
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
                .build();
    }
}