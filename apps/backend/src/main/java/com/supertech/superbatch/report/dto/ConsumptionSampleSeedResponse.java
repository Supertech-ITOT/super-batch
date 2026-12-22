package com.supertech.superbatch.report.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConsumptionSampleSeedResponse {
    private int tagsSeeded;
    private int logsCreated;
    private LocalDateTime rangeStart;
    private LocalDateTime rangeEnd;
}
