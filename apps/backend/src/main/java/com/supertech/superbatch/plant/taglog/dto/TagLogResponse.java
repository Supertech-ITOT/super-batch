package com.supertech.superbatch.plant.taglog.dto;

import java.time.LocalDateTime;

import lombok.Builder;

@Builder
public record TagLogResponse(
        Long id,
        Long tagId,
        String tagName,
        String value,
        String quality,
        LocalDateTime timestamp) {
}
