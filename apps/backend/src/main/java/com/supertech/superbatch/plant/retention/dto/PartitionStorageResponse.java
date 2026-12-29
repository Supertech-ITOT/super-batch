package com.supertech.superbatch.plant.retention.dto;

public record PartitionStorageResponse(
        String tableName,
        String monthLabel,
        String periodStart,
        long sizeBytes,
        long estimatedRows,
        boolean inProgress) {
}
