package com.supertech.superbatch.report.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;
import com.supertech.superbatch.plant.taglog.mapper.TagLogMapper;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;
import com.supertech.superbatch.report.service.TagTrendReportService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@RequiresLicense()
@RequiresPermission(ModuleType.REPORT)
public class TagTrendReportServiceImpl implements TagTrendReportService {

    private final TagLogRepository tagLogRepository;
    private final TagLogMapper tagLogMapper;

    @Override
    public List<TagLogResponse> getTrend(
            List<Long> tagIds,
            LocalDateTime startDate,
            LocalDateTime endDate,
            boolean goodQualityOnly) {
        if (tagIds == null || tagIds.isEmpty()) {
            return List.of();
        }
        LocalDateTime effectiveEnd = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime effectiveStart = startDate != null ? startDate : effectiveEnd.minusHours(1);
        return tagLogRepository
                .findByTagIdInAndTimestampBetweenOrderByTimestampAsc(tagIds, effectiveStart, effectiveEnd)
                .stream()
                .filter(log -> !goodQualityOnly || "GOOD".equalsIgnoreCase(log.getQuality()))
                .map(tagLogMapper::toResponse)
                .toList();
    }
}
