package com.supertech.acquisition.taglog.mapper;

import org.springframework.stereotype.Component;

import com.supertech.acquisition.taglog.dto.TagLogRequest;
import com.supertech.acquisition.taglog.entity.TagLog;

@Component
public class TagLogMapper {

    public TagLog toEntity(TagLogRequest request) {
        return TagLog.builder()
                .tagId(request.tagId())
                .value(request.value())
                .quality(request.quality())
                .timestamp(request.timestamp())
                .build();
    }
}