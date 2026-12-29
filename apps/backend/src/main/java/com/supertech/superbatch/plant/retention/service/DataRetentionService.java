package com.supertech.superbatch.plant.retention.service;

import com.supertech.superbatch.plant.retention.dto.DataRetentionRequest;
import com.supertech.superbatch.plant.retention.dto.DataRetentionResponse;

public interface DataRetentionService {
    DataRetentionResponse getStatus();

    DataRetentionResponse updateRetention(DataRetentionRequest request);
}
