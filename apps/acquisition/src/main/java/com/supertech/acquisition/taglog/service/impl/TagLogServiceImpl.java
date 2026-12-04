package com.supertech.acquisition.taglog.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.acquisition.taglog.dto.TagLogRequest;
import com.supertech.acquisition.taglog.entity.TagLog;
import com.supertech.acquisition.taglog.mapper.TagLogMapper;
import com.supertech.acquisition.taglog.repository.TagLogRepository;
import com.supertech.acquisition.taglog.service.TagLogService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TagLogServiceImpl implements TagLogService {
    private final TagLogRepository tagLogRepository;
    private final TagLogMapper tagLogMapper;

    @Override
    @Transactional
    public void save(TagLogRequest request) {
        TagLog tagLog = tagLogMapper.toEntity(request);
        tagLogRepository.save(tagLog);
    }
}