package com.supertech.superbatch.plant.retention.mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.retention.dto.ArchiveFileResponse;
import com.supertech.superbatch.plant.retention.dto.DataRetentionResponse;
import com.supertech.superbatch.plant.retention.dto.PartitionStorageResponse;
import com.supertech.superbatch.plant.retention.entity.DataRetentionConfig;

@Component
public class DataRetentionMapper {

    public DataRetentionResponse toResponse(
            DataRetentionConfig config,
            String dbBackupDirectory,
            long databaseSizeBytes,
            long totalSizeBytes,
            long totalEstimatedRows,
            List<PartitionStorageResponse> partitions,
            List<ArchiveFileResponse> dbBackups) {
        return DataRetentionResponse.builder()
                .retentionMonths(config.getRetentionMonths())
                .dbBackupDirectory(dbBackupDirectory)
                .lastCleanupAt(config.getLastCleanupAt())
                .databaseSizeBytes(databaseSizeBytes)
                .totalSizeBytes(totalSizeBytes)
                .totalEstimatedRows(totalEstimatedRows)
                .partitions(partitions)
                .dbBackups(dbBackups)
                .build();
    }
}
