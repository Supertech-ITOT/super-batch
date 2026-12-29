package com.supertech.superbatch.report.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;
import com.supertech.superbatch.report.service.TagTrendReportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reports/tag-trend")
@RequiredArgsConstructor
public class TagTrendReportController {

    private final TagTrendReportService tagTrendReportService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<TagLogResponse>>> getTrend(
            @RequestParam List<Long> tagIds,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "false") boolean goodQualityOnly) {
        List<TagLogResponse> res = tagTrendReportService.getTrend(tagIds, startDate, endDate, goodQualityOnly);
        return ResponseEntity.ok(ApiResponse.success("Tag trend data fetched successfully", res));
    }
}
