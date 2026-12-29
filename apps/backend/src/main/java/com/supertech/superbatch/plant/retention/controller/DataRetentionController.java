package com.supertech.superbatch.plant.retention.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.plant.retention.dto.DataRetentionRequest;
import com.supertech.superbatch.plant.retention.dto.DataRetentionResponse;
import com.supertech.superbatch.plant.retention.service.DataRetentionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/data-retention")
@RequiredArgsConstructor
public class DataRetentionController {

    private final DataRetentionService dataRetentionService;

    @GetMapping
    public ResponseEntity<ApiResponse<DataRetentionResponse>> getStatus() {
        return ResponseEntity.ok(ApiResponse.success("Data retention status fetched", dataRetentionService.getStatus()));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<DataRetentionResponse>> update(@Valid @RequestBody DataRetentionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Data retention policy updated", dataRetentionService.updateRetention(request)));
    }
}
