package com.supertech.superbatch.plant.retention.controller;

import java.nio.file.Path;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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

    @PostMapping("/db-backups")
    public ResponseEntity<ApiResponse<DataRetentionResponse>> createDbBackup() {
        return ResponseEntity.ok(ApiResponse.success("Database backup completed successfully", dataRetentionService.createDbBackup()));
    }

    @GetMapping("/db-backups/{fileName:.+}")
    public ResponseEntity<Resource> downloadDbBackup(@PathVariable String fileName) {
        Path file = dataRetentionService.getDbBackupFile(fileName);
        Resource resource = new FileSystemResource(file);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getFileName() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    @DeleteMapping("/db-backups/{fileName:.+}")
    public ResponseEntity<ApiResponse<DataRetentionResponse>> deleteDbBackup(@PathVariable String fileName) {
        return ResponseEntity.ok(ApiResponse.success("Database backup deleted successfully", dataRetentionService.deleteDbBackup(fileName)));
    }
}
