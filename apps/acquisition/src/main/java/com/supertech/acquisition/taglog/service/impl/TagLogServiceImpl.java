package com.supertech.acquisition.taglog.service.impl;

import java.util.List;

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

    @Override
    @Transactional
    public void saveAll(List<TagLogRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            return;
        }
        List<TagLog> entities = requests.stream()
                .map(tagLogMapper::toEntity)
                .toList();
        tagLogRepository.saveAll(entities);
    }
}