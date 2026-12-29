package com.supertech.superbatch.report.service;

import java.time.LocalDateTime;
import java.util.List;

import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;

public interface TagTrendReportService {
    List<TagLogResponse> getTrend(
            List<Long> tagIds,
            LocalDateTime startDate,
            LocalDateTime endDate,
            boolean goodQualityOnly);
}
