package com.supertech.superbatch.report.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.report.dto.ConsumptionReportRequest;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse;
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
}
