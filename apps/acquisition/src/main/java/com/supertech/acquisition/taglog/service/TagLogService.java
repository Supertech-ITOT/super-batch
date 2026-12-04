package com.supertech.acquisition.taglog.service;

import com.supertech.acquisition.taglog.dto.TagLogRequest;

public interface TagLogService {

    void save(TagLogRequest request);

}