package com.supertech.superbatch.report.dto;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OnOffSampleSeedRequest {

    @NotEmpty(message = "At least one tag must be selected")
    private List<Long> tagIds;

    @Min(1)
    @Max(365)
    @Builder.Default
    private Integer days = 30;

    @Min(1)
    @Max(12)
    @Builder.Default
    private Integer cyclesPerDay = 3;

    @Builder.Default
    private Boolean replaceExisting = true;
}
