package com.supertech.superbatch.report.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.report.dto.ConsumptionReportRequest;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedRequest;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedResponse;
import com.supertech.superbatch.report.service.ConsumptionReportService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reports/consumption")
@RequiredArgsConstructor
public class ConsumptionReportController {

    private final ConsumptionReportService consumptionReportService;

    @PostMapping
    public ResponseEntity<ApiResponse<ConsumptionReportResponse>> generateConsumptionReport(
            @Valid @RequestBody ConsumptionReportRequest request) {
        ConsumptionReportResponse res = consumptionReportService.generateConsumptionReport(request);
        return ResponseEntity.ok(ApiResponse.success("Consumption report generated successfully", res));
    }

    @PostMapping("/seed-sample")
    public ResponseEntity<ApiResponse<ConsumptionSampleSeedResponse>> seedSampleTagLogs(
            @Valid @RequestBody ConsumptionSampleSeedRequest request) {
        ConsumptionSampleSeedResponse res = consumptionReportService.seedSampleTagLogs(request);
        return ResponseEntity.ok(ApiResponse.success("Sample tag logs created successfully", res));
    }
}
