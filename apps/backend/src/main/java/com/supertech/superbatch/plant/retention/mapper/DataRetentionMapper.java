package com.supertech.superbatch.plant.retention.mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.retention.dto.DataRetentionResponse;
import com.supertech.superbatch.plant.retention.dto.PartitionStorageResponse;
import com.supertech.superbatch.plant.retention.entity.DataRetentionConfig;

@Component
public class DataRetentionMapper {

    public DataRetentionResponse toResponse(
            DataRetentionConfig config,
            long databaseSizeBytes,
            long totalSizeBytes,
            long totalEstimatedRows,
            List<PartitionStorageResponse> partitions) {
        return DataRetentionResponse.builder()
                .retentionMonths(config.getRetentionMonths())
                .lastCleanupAt(config.getLastCleanupAt())
                .databaseSizeBytes(databaseSizeBytes)
                .totalSizeBytes(totalSizeBytes)
                .totalEstimatedRows(totalEstimatedRows)
                .partitions(partitions)
                .build();
    }
}
