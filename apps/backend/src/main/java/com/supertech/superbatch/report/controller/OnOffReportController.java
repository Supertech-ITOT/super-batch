package com.supertech.superbatch.report.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.report.dto.OnOffReportRequest;
import com.supertech.superbatch.report.dto.OnOffReportResponse;
import com.supertech.superbatch.report.service.OnOffReportService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reports/on-off")
@RequiredArgsConstructor
public class OnOffReportController {

    private final OnOffReportService onOffReportService;

    @PostMapping
    public ResponseEntity<ApiResponse<OnOffReportResponse>> generateOnOffReport(
            @Valid @RequestBody OnOffReportRequest request) {
        OnOffReportResponse res = onOffReportService.generateOnOffReport(request);
        return ResponseEntity.ok(ApiResponse.success("ON-OFF report generated successfully", res));
    }
}
