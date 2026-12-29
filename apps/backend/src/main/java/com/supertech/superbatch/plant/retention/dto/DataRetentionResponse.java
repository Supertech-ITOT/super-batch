package com.supertech.superbatch.plant.retention.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Builder;

@Builder
public record DataRetentionResponse(
        int retentionMonths,
        String dbBackupDirectory,
        LocalDateTime lastCleanupAt,
        long databaseSizeBytes,
        long totalSizeBytes,
        long totalEstimatedRows,
        List<PartitionStorageResponse> partitions,
        List<ArchiveFileResponse> dbBackups) {
}
