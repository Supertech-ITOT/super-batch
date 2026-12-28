package com.supertech.acquisition.taglog.service;

import java.util.List;

import com.supertech.acquisition.taglog.dto.TagLogRequest;

public interface TagLogService {

    void save(TagLogRequest request);

    void saveAll(List<TagLogRequest> requests);

}