package com.supertech.superbatch.plant.retention.service;

import java.nio.file.Path;

import com.supertech.superbatch.plant.retention.dto.DataRetentionRequest;
import com.supertech.superbatch.plant.retention.dto.DataRetentionResponse;

public interface DataRetentionService {
    DataRetentionResponse getStatus();

    DataRetentionResponse updateRetention(DataRetentionRequest request);

    DataRetentionResponse createDbBackup();

    Path getDbBackupFile(String fileName);

    DataRetentionResponse deleteDbBackup(String fileName);
}
