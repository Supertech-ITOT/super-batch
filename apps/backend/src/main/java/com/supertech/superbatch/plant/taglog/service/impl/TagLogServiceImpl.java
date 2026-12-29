package com.supertech.superbatch.plant.taglog.service.impl;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;
import com.supertech.superbatch.plant.taglog.dto.TagLogSearchRequest;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.plant.taglog.mapper.TagLogMapper;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;
import com.supertech.superbatch.plant.taglog.service.TagLogService;
import com.supertech.superbatch.plant.taglog.specification.TagLogSpecification;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@RequiresLicense()
@RequiresPermission(anyOf = { ModuleType.PLANT_MODEL, ModuleType.REPORT })
public class TagLogServiceImpl implements TagLogService {
    private final TagLogRepository tagLogRepository;
    private final TagLogMapper tagLogMapper;

    @Override
    public Page<TagLogResponse> getAll(TagLogSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.page(),
                request.size(),
                Sort.by(Sort.Order.desc("timestamp"), Sort.Order.desc("id")));
        Specification<TagLog> specification = TagLogSpecification.hasTagName(request.tagName())
                .and(TagLogSpecification.hasControlModuleId(request.controlModuleId()))
                .and(TagLogSpecification.hasEquipmentId(request.equipmentId()))
                .and(TagLogSpecification.loggedAfter(request.startDate()))
                .and(TagLogSpecification.loggedBefore(request.endDate()));
        return tagLogRepository.findAll(specification, pageable).map(tagLogMapper::toResponse);
    }
}
