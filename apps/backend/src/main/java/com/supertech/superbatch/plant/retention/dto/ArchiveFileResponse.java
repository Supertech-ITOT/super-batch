package com.supertech.superbatch.plant.retention.dto;

import java.time.LocalDateTime;

public record ArchiveFileResponse(
        String fileName,
        long sizeBytes,
        LocalDateTime archivedAt) {
}
