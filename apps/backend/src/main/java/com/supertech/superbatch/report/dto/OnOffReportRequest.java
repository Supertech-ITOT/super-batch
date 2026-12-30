package com.supertech.superbatch.report.dto;

import java.time.LocalDateTime;
import java.util.List;
import jakarta.validation.constraints.*;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OnOffReportRequest {

    @NotEmpty(message = "At least one tag must be selected")
    private List<Long> tagIds;

    @NotNull(message = "Start date is required")
    private LocalDateTime startDate;

    @NotNull(message = "End date is required")
    private LocalDateTime endDate;

    @Builder.Default
    private Boolean includePreviousPeriod = true;

    @Builder.Default
    private Boolean goodQualityOnly = false;

    @Builder.Default
    private Boolean showLogs = true;

    @Builder.Default
    private Boolean showBadQuality = true;

    @Builder.Default
    private Boolean showSessions = true;

    @Min(0)
    @Max(23)
    @Builder.Default
    private Integer dayStartHour = 7;
}
