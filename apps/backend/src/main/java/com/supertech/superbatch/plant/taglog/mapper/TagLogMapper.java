package com.supertech.superbatch.plant.taglog.mapper;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;
import com.supertech.superbatch.plant.taglog.entity.TagLog;

@Component
public class TagLogMapper {
    public TagLogResponse toResponse(TagLog tagLog) {
        return TagLogResponse.builder()
                .id(tagLog.getId())
                .tagId(tagLog.getTag().getId())
                .tagName(tagLog.getTag().getTagName())
                .value(tagLog.getValue())
                .quality(tagLog.getQuality())
                .timestamp(tagLog.getTimestamp())
                .build();
    }
}
