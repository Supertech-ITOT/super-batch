package com.supertech.superbatch.report.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConsumptionReportRequest {

    @NotEmpty(message = "At least one tag must be selected")
    private List<Long> tagIds;

    @NotNull(message = "Start date is required")
    private LocalDateTime startDate;

    @NotNull(message = "End date is required")
    private LocalDateTime endDate;

    @Builder.Default
    private ConsumptionCalculationMode calculationMode = ConsumptionCalculationMode.TOTALIZER;

    private String unit;

    private Double costPerUnit;

    private Double targetPerPeriod;

    @Builder.Default
    private Boolean includePreviousPeriod = true;

    @Builder.Default
    private Boolean goodQualityOnly = false;

    @Builder.Default
    private Boolean showShare = true;

    @Builder.Default
    private Boolean showLogs = true;

    @Builder.Default
    private Boolean showBadQuality = true;

    @Min(0)
    @Max(23)
    @Builder.Default
    private Integer dayStartHour = 7;
}
