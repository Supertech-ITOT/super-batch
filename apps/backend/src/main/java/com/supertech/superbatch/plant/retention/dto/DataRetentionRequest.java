package com.supertech.superbatch.plant.retention.dto;

import jakarta.validation.constraints.NotNull;

public record DataRetentionRequest(
        @NotNull(message = "Retention period is required") Integer retentionMonths) {
}
