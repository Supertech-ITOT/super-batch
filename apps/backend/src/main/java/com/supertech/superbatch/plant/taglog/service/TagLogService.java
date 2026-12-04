package com.supertech.superbatch.plant.taglog.service;

import org.springframework.data.domain.Page;

import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;
import com.supertech.superbatch.plant.taglog.dto.TagLogSearchRequest;

public interface TagLogService {
    Page<TagLogResponse> getAll(TagLogSearchRequest request);
}
